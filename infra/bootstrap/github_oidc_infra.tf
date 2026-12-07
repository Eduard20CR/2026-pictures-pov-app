resource "aws_iam_role" "github_actions_dev_infra" {
  name               = "${var.project}-dev-gha-infra"
  assume_role_policy = data.aws_iam_policy_document.github_trust["dev/infra"].json

  tags = {
    Environment = "dev"
  }
}

data "aws_iam_policy_document" "github_actions_dev_infra" {
  statement {
    # No SSM access: dev infra must never read secrets (#229).
    sid       = "AppServices"
    actions   = ["lambda:*", "apigateway:*", "cloudfront:*", "logs:*", "scheduler:*", "cognito-idp:*"]
    resources = ["*"]
  }

  statement {
    sid       = "DevQueues"
    actions   = ["sqs:*"]
    resources = ["arn:aws:sqs:*:${data.aws_caller_identity.current.account_id}:${var.project}-dev-*"]
  }

  statement {
    sid       = "DevBuckets"
    actions   = ["s3:*"]
    resources = ["arn:aws:s3:::${var.project}-dev-*", "arn:aws:s3:::${var.project}-dev-*/*"]
  }

  statement {
    sid       = "DevAlerts"
    actions   = ["sns:*"]
    resources = ["arn:aws:sns:*:${data.aws_caller_identity.current.account_id}:${var.project}-dev-*"]
  }

  statement {
    sid       = "DevAlarms"
    actions   = ["cloudwatch:PutMetricAlarm", "cloudwatch:DeleteAlarms", "cloudwatch:DescribeAlarms", "cloudwatch:ListTagsForResource", "cloudwatch:TagResource", "cloudwatch:UntagResource"]
    resources = ["arn:aws:cloudwatch:*:${data.aws_caller_identity.current.account_id}:alarm:${var.project}-dev-*"]
  }

  statement {
    sid       = "StateList"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.tfstate.arn]
  }

  statement {
    sid       = "StateDevOnly"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.tfstate.arn}/dev/*"]
  }

  statement {
    sid       = "DevRoles"
    actions   = ["iam:*"]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${var.project}-dev-*"]
  }

  statement {
    sid       = "ProtectPipelineRoles"
    effect    = "Deny"
    actions   = ["iam:*"]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${var.project}-dev-gha-*"]
  }
}

resource "aws_iam_role_policy" "github_actions_dev_infra" {
  name   = "deploy-infra"
  role   = aws_iam_role.github_actions_dev_infra.id
  policy = data.aws_iam_policy_document.github_actions_dev_infra.json
}

resource "aws_iam_role" "github_actions_prod_infra" {
  name               = "${var.project}-prod-gha-infra"
  assume_role_policy = data.aws_iam_policy_document.github_trust["prod/infra"].json

  tags = {
    Environment = "prod"
  }
}

data "aws_iam_policy_document" "github_actions_prod_infra" {
  statement {
    # No SSM access: prod infra never reads the database secrets.
    sid       = "AppServices"
    actions   = ["lambda:*", "apigateway:*", "cloudfront:*", "logs:*", "scheduler:*", "cognito-idp:*"]
    resources = ["*"]
  }

  statement {
    sid       = "ProdQueues"
    actions   = ["sqs:*"]
    resources = ["arn:aws:sqs:*:${data.aws_caller_identity.current.account_id}:${var.project}-prod-*"]
  }

  statement {
    sid       = "ProdBuckets"
    actions   = ["s3:*"]
    resources = ["arn:aws:s3:::${var.project}-prod-*", "arn:aws:s3:::${var.project}-prod-*/*"]
  }

  statement {
    sid       = "ProdAlerts"
    actions   = ["sns:*"]
    resources = ["arn:aws:sns:*:${data.aws_caller_identity.current.account_id}:${var.project}-prod-*"]
  }

  statement {
    sid       = "ProdAlarms"
    actions   = ["cloudwatch:PutMetricAlarm", "cloudwatch:DeleteAlarms", "cloudwatch:DescribeAlarms", "cloudwatch:ListTagsForResource", "cloudwatch:TagResource", "cloudwatch:UntagResource"]
    resources = ["arn:aws:cloudwatch:*:${data.aws_caller_identity.current.account_id}:alarm:${var.project}-prod-*"]
  }

  statement {
    sid       = "StateList"
    actions   = ["s3:ListBucket"]
    resources = [aws_s3_bucket.tfstate.arn]
  }

  statement {
    sid       = "StateProdOnly"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.tfstate.arn}/prod/*"]
  }

  statement {
    sid       = "ProdRoles"
    actions   = ["iam:*"]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${var.project}-prod-*"]
  }

  statement {
    sid       = "ProtectPipelineRoles"
    effect    = "Deny"
    actions   = ["iam:*"]
    resources = ["arn:aws:iam::${data.aws_caller_identity.current.account_id}:role/${var.project}-prod-gha-*"]
  }
}

resource "aws_iam_role_policy" "github_actions_prod_infra" {
  name   = "deploy-infra"
  role   = aws_iam_role.github_actions_prod_infra.id
  policy = data.aws_iam_policy_document.github_actions_prod_infra.json
}
