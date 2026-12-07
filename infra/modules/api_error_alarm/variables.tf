variable "name_prefix" {
  type        = string
  description = "Prefix for resource names: <project>-<environment>."
}

variable "api_id" {
  type        = string
  description = "ID of the HTTP API to watch."
}

variable "alert_email" {
  type        = string
  description = "Email that receives the alerts. Not committed: set through TF_VAR_alert_email."
}
