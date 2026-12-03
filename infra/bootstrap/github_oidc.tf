locals {
  # GitHub OIDC immutable subject: <owner>@<owner_id>/<repo>@<repo_id>
  github_repo = "Eduard20CR@41557299/2026-pictures-pov-app@1407560871"
  # job_workflow_ref uses the repository name, not the immutable IDs.
  github_repo_path = "Eduard20CR/2026-pictures-pov-app"

  # Each role trusts only its own deploy workflow on main, run in the GitHub
  # Environment of its environment (ADR 0020). Prod workflows are reusable
  # workflows called by release-prod.yaml; job_workflow_ref names the callee.
  deploy_workflows = {
    "dev/api"              = "api-deploy-dev.yaml"
    "dev/image_processor"  = "image-processor-deploy-dev.yaml"
    "dev/infra"            = "infra-deploy-dev.yaml"
    "dev/upload_cleanup"   = "upload-cleanup-deploy-dev.yaml"
    "dev/web"              = "web-deploy-dev.yaml"
    "dev/zip_export"       = "zip-export-deploy-dev.yaml"
    "prod/api"             = "api-deploy-prod.yaml"
    "prod/image_processor" = "image-processor-deploy-prod.yaml"
    "prod/infra"           = "infra-deploy-prod.yaml"
    "prod/upload_cleanup"  = "upload-cleanup-deploy-prod.yaml"
    "prod/web"             = "web-deploy-prod.yaml"
    "prod/zip_export"      = "zip-export-deploy-prod.yaml"
  }
}

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

data "aws_iam_policy_document" "github_trust" {
  for_each = local.deploy_workflows

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github.arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:${local.github_repo}:environment:${split("/", each.key)[0]}"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:job_workflow_ref"
      values   = ["${local.github_repo_path}/.github/workflows/${each.value}@refs/heads/main"]
    }
  }
}
