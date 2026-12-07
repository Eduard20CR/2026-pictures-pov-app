# Lambda created these log groups on its first run, without retention. Imported so Terraform
# sets RNF-OPE-04's 30 days on them (#90). Harmless after the first apply: remove once both stacks applied.
import {
  to = module.api_lambda.aws_cloudwatch_log_group.this
  id = "/aws/lambda/${local.name_prefix}-api"
}

import {
  to = module.image_processor_lambda.aws_cloudwatch_log_group.this
  id = "/aws/lambda/${local.name_prefix}-image-processor"
}

import {
  to = module.upload_cleanup_lambda.aws_cloudwatch_log_group.this
  id = "/aws/lambda/${local.name_prefix}-upload-cleanup"
}

import {
  to = module.zip_export_lambda.aws_cloudwatch_log_group.this
  id = "/aws/lambda/${local.name_prefix}-zip-export"
}
