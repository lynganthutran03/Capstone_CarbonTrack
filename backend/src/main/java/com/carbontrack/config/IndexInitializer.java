package com.carbontrack.config;

import com.carbontrack.model.Activity;
import com.carbontrack.model.Comment;
import com.carbontrack.model.Notification;
import com.carbontrack.model.PasswordResetToken;
import com.carbontrack.model.Post;
import com.carbontrack.model.User;
import com.carbontrack.model.UserChallenge;
import org.bson.Document;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.Aggregation;
import org.springframework.data.mongodb.core.index.IndexDefinition;
import org.springframework.data.mongodb.core.index.IndexOperations;
import org.springframework.data.mongodb.core.index.MongoPersistentEntityIndexResolver;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class IndexInitializer {

    private static final Logger log = LoggerFactory.getLogger(IndexInitializer.class);

    private static final List<Class<?>> INDEXED = List.of(
            User.class, Activity.class, UserChallenge.class, Post.class, Comment.class, PasswordResetToken.class,
            Notification.class);

    private final MongoTemplate mongo;

    public IndexInitializer(MongoTemplate mongo) {
        this.mongo = mongo;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void ensureIndexes() {
        var resolver = new MongoPersistentEntityIndexResolver(mongo.getConverter().getMappingContext());
        for (Class<?> type : INDEXED) {
            IndexOperations ops = mongo.indexOps(type);
            for (IndexDefinition index : resolver.resolveIndexFor(type)) {
                try {
                    ops.ensureIndex(index);
                } catch (RuntimeException e) {
                    log.warn("Could not create index {} on {}: {}", index.getIndexKeys().toJson(),
                            type.getSimpleName(), e.getMessage());
                    if (type == User.class) logDuplicateEmails();
                    if (type == UserChallenge.class) logDuplicateJoins();
                }
            }
        }
    }

    private void logDuplicateEmails() {
        logDuplicates("users", "email", Aggregation.newAggregation(
                Aggregation.project().and("email").toLower().as("key"),
                Aggregation.group("key").count().as("count"),
                Aggregation.match(Criteria.where("count").gt(1))));
    }

    private void logDuplicateJoins() {
        logDuplicates("user_challenges", "userId+challengeId", Aggregation.newAggregation(
                Aggregation.group("userId", "challengeId").count().as("count"),
                Aggregation.match(Criteria.where("count").gt(1))));
    }

    private void logDuplicates(String collection, String field, Aggregation aggregation) {
        List<Document> dupes = mongo.aggregate(aggregation, collection, Document.class).getMappedResults();
        dupes.forEach(d -> log.warn("Duplicate {} in {}: {} ({} documents)", field, collection, d.get("_id"), d.get("count")));
    }
}
