variable "project" {
  description = "Project name, used as a prefix for resource names."
  type        = string
  default     = "pictures-pov"
}

variable "environment" {
  description = "Project environment."
  type        = string
  default     = "prod"
}

variable "alert_email" {
  description = "Email that receives this environment's alerts. Set through TF_VAR_alert_email (GitHub variable ALERT_EMAIL)."
  type        = string

  validation {
    condition     = can(regex("^[^@\\s]+@[^@\\s]+$", var.alert_email))
    error_message = "Set alert_email (GitHub variable ALERT_EMAIL) to an email address."
  }
}
