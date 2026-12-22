package com.carbontrack.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "user_challenges")
@CompoundIndex(name = "user_challenge_unique", def = "{'userId': 1, 'challengeId': 1}", unique = true)
public class UserChallenge implements HasId {

    @Id
    private String id;

    private String userId;
    private String challengeId;
    private String joinedDate;
    private String status;
}
