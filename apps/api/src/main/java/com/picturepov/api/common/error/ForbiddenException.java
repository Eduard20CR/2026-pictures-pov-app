package com.picturepov.api.common.error;

/** 403 with a specific code, for an action the caller is known to be refused (e.g. a banned device). */
public class ForbiddenException extends RuntimeException {
    private final ErrorCode code;

    public ForbiddenException(ErrorCode code, String message) {
        super(message);
        this.code = code;
    }

    public ErrorCode getCode() { return code; }
}
