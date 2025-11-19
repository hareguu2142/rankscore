import { db } from './firebase-config.js';
import { ref, set } from "firebase/database";

const data = {
    "correct_answers": {
        "ANSWER_CODE_1": true,
        "ANSWER_CODE_2": true,
        "SECRET_KEY_99": true
    },
    "students": {
        "2519": "Kim Young-chan",
        "2520": "Lee Ji-soo",
        "2521": "Park Min-jun"
    },
    "scores": {
        "2519": {
            "name": "Kim Young-chan",
            "score": 10,
            "last_submission_time": 1731978000000
        }
    },
    "submissions": {
        "2519": {
            "ANSWER_CODE_1": true
        }
    }
};

async function seedDatabase() {
    console.log("Starting database seed...");
    try {
        await set(ref(db, 'rankscore'), data);
        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
}

seedDatabase();
