
const mongoose = require("mongoose");

const workoutSchema = new mongoose.Schema({
    exercise: {
        type: String,
        required: true,
        trim: true
    },

    bodyPart: {
        type: String,
        default: "Other"
    },

    duration: {
        type: Number,
        required: true,
        min: 1
    },

    calories: {
        type: Number,
        default: 0,
        min: 0
    },

    notes: {
        type: String,
        default: ""
    },

    date: {
        type: Date,
        default: Date.now
    }
});

const Workout = mongoose.model("Workout", workoutSchema);

module.exports = Workout;
