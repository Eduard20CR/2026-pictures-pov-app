data "aws_iam_policy_document" "assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["lambda.amazonaws.com"]
    }
  }
}

data "aws_region" "current" {}
data "aws_caller_identity" "current" {}

resource "aws_iam_role" "this" {
  name               = "${var.name}-lambda"
  assume_role_policy = data.aws_iam_policy_document.assume.json
}

resource "aws_iam_role_policy_attachment" "logs" {
  role       = aws_iam_role.this.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
}

data "aws_iam_policy_document" "ssm_read" {
  statement {
    actions = ["ssm:GetParametersByPath", "ssm:GetParameters", "ssm:GetParameter"]
    resources = [
      "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${var.ssm_parameter_path}",
      "arn:aws:ssm:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:parameter${var.ssm_parameter_path}/*",
    ]
  }
}

resource "aws_iam_role_policy" "ssm_read" {
  name   = "${var.name}-read-ssm-parameters"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.ssm_read.json
}

data "aws_iam_policy_document" "photos_upload" {
  statement {
    actions   = ["s3:PutObject"]
    resources = ["${var.photos_bucket_arn}/originals/*"]
  }
}

resource "aws_iam_role_policy" "photos_upload" {
  name   = "${var.name}-photos-upload"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.photos_upload.json
}

# Signed links that show thumbnails in the review and download originals and ZIPs (RNF-SEG-05).
data "aws_iam_policy_document" "photos_view" {
  statement {
    actions = ["s3:GetObject"]
    resources = [
      "${var.photos_bucket_arn}/thumbs/*",
      "${var.photos_bucket_arn}/originals/*",
      "${var.photos_bucket_arn}/zips/*",
    ]
  }
}

resource "aws_iam_role_policy" "photos_view" {
  name   = "${var.name}-photos-view"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.photos_view.json
}

# The organizer deletes a photo: original and thumbnail go at once (RF-ORG-18, RN-07).
data "aws_iam_policy_document" "photos_delete" {
  statement {
    actions = ["s3:DeleteObject"]
    resources = [
      "${var.photos_bucket_arn}/originals/*",
      "${var.photos_bucket_arn}/thumbs/*",
    ]
  }
}

resource "aws_iam_role_policy" "photos_delete" {
  name   = "${var.name}-photos-delete"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.photos_delete.json
}

# Queues ZIP requests for the worker (ADR 0008).
data "aws_iam_policy_document" "zip_export_send" {
  statement {
    actions   = ["sqs:SendMessage"]
    resources = [var.zip_export_queue_arn]
  }
}

resource "aws_iam_role_policy" "zip_export_send" {
  name   = "${var.name}-zip-export-send"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.zip_export_send.json
}

# Lists the administrators on the Users page (RF-ADM-09).
data "aws_iam_policy_document" "cognito_list_admins" {
  statement {
    actions   = ["cognito-idp:ListUsersInGroup"]
    resources = [var.cognito_user_pool_arn]
  }
}

resource "aws_iam_role_policy" "cognito_list_admins" {
  name   = "${var.name}-cognito-list-admins"
  role   = aws_iam_role.this.id
  policy = data.aws_iam_policy_document.cognito_list_admins.json
}

# RNF-OPE-04: logs kept 30 days. Lambda created this group on its first run; the stack imports it.
resource "aws_cloudwatch_log_group" "this" {
  name              = "/aws/lambda/${var.name}"
  retention_in_days = 30
}

resource "aws_lambda_function" "this" {
  function_name = var.name
  role          = aws_iam_role.this.arn
  runtime       = "java21"
  handler       = "run.sh"
  s3_bucket     = var.s3_bucket
  s3_key        = var.s3_key
  architectures = ["arm64"]
  layers        = ["arn:aws:lambda:${data.aws_region.current.region}:753240598075:layer:LambdaAdapterLayerArm64:30"]
  memory_size   = 3008
  timeout       = 30
  publish       = true

  snap_start {
    apply_on = "PublishedVersions"
  }

  environment {
    variables = merge({
      AWS_LAMBDA_EXEC_WRAPPER      = "/opt/bootstrap"
      AWS_LWA_READINESS_CHECK_PATH = "/api/actuator/health/liveness"
      JAVA_TOOL_OPTIONS            = "-XX:+TieredCompilation -XX:TieredStopAtLevel=1"
    }, var.environment_variables)
  }

  # Spring Boot already writes JSON lines (logging.structured.format.console).
  logging_config {
    log_format = "Text"
    log_group  = aws_cloudwatch_log_group.this.name
  }

  lifecycle {
    ignore_changes = [s3_key]
  }
}

resource "aws_lambda_alias" "live" {
  name             = "live"
  function_name    = aws_lambda_function.this.function_name
  function_version = aws_lambda_function.this.version

  lifecycle {
    ignore_changes = [function_version]
  }
}