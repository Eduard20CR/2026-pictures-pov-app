package com.picturepov.api.user;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.cognitoidentityprovider.CognitoIdentityProviderClient;
import software.amazon.awssdk.services.cognitoidentityprovider.model.AttributeType;

import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/** Who is an administrator: the Cognito "admins" group is the only record of it, read live (RF-ADM-09). */
@Component
class CognitoAdminGroupClient {

    private static final String ADMINS_GROUP = "admins";
    private static final String USER_ID_ATTRIBUTE = "sub";

    private final CognitoIdentityProviderClient cognito;
    private final String userPoolId;

    CognitoAdminGroupClient(CognitoIdentityProviderClient cognito, @Value("${app.cognito.user-pool-id}") String userPoolId) {
        this.cognito = cognito;
        this.userPoolId = userPoolId;
    }

    /** The {@code sub} of every member, which is the user's id. */
    Set<UUID> adminIds() {
        return cognito.listUsersInGroupPaginator(request -> request.userPoolId(userPoolId).groupName(ADMINS_GROUP))
                .users().stream()
                .flatMap(user -> user.attributes().stream())
                .filter(attribute -> attribute.name().equals(USER_ID_ATTRIBUTE))
                .map(AttributeType::value)
                .map(UUID::fromString)
                .collect(Collectors.toSet());
    }
}
