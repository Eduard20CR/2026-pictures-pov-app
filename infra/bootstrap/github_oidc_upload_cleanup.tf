resource "aws_iam_role" "github_actions_dev_upload_cleanup" {
  name               = "${var.project}-dev-gha-upload-cleanup"
  assume_role_policy = data.aws_iam_policy_document.github_trust["dev/upload_cleanup"].json

  tags = {
    Environment = "dev"
  }
}

data "aws_iam_policy_document" "github_actions_dev_upload_cleanup" {
  statement {
    sid       = "UploadArtifact"
    actions   = ["s3:PutObject", "s3:GetObject"]
    resources = ["arn:aws:s3:::${var.project}-dev-artifacts-${data.aws_caller_identity.current.account_id}/upload-cleanup/*"]
  }

  statement {
    sid = "DeployLambda"
    actions = [
      "lambda:UpdateFunctionCode",
      "lambda:GetFunctionConfiguration",
    ]
    resources = [
      "arn:aws:lambda:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:function:${var.project}-dev-upload-cleanup",
    ]
  }
}

resource "aws_iam_role_policy" "github_actions_dev_upload_cleanup" {
  name   = "deploy-upload-cleanup"
  role   = aws_iam_role.github_actions_dev_upload_cleanup.id
  policy = data.aws_iam_policy_document.github_actions_dev_upload_cleanup.json
}

resource "aws_iam_role" "github_actions_prod_upload_cleanup" {
  name               = "${var.project}-prod-gha-upload-cleanup"
  assume_role_policy = data.aws_iam_policy_document.github_trust["prod/upload_cleanup"].json

  tags = {
    Environment = "prod"
  }
}

data "aws_iam_policy_document" "github_actions_prod_upload_cleanup" {
  statement {
    sid       = "UploadArtifact"
    actions   = ["s3:PutObject", "s3:GetObject"]
    resources = ["arn:aws:s3:::${var.project}-prod-artifacts-${data.aws_caller_identity.current.account_id}/upload-cleanup/*"]
  }

  statement {
    sid = "DeployLambda"
    actions = [
      "lambda:UpdateFunctionCode",
      "lambda:GetFunctionConfiguration",
    ]
    resources = [
      "arn:aws:lambda:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:function:${var.project}-prod-upload-cleanup",
    ]
  }
}

resource "aws_iam_role_policy" "github_actions_prod_upload_cleanup" {
  name   = "deploy-upload-cleanup"
  role   = aws_iam_role.github_actions_prod_upload_cleanup.id
  policy = data.aws_iam_policy_document.github_actions_prod_upload_cleanup.json
}
