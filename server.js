
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const Workout = require("./models/Workout");

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());

// POST API - Save a new workout
app.post("/api/workouts", async (req, res) => {
    try {
        const workout = new Workout({
            exercise: req.body.exercise,
            duration: req.body.duration,
            calories: req.body.calories
        });

        const savedWorkout = await workout.save();

        res.status(201).json({
            message: "Workout saved successfully!",
            workout: savedWorkout
        });

    } catch (error) {
        console.error("Save error:", error);

        res.status(500).json({
            message: "Error saving workout",
            error: error.message
        });
    }
});

// GET API - Retrieve all workouts
app.get("/api/workouts", async (req, res) => {
    try {
        const workouts = await Workout.find().sort({ date: -1 });

        res.status(200).json({
            message: "Workouts retrieved successfully!",
            workouts: workouts
        });

    } catch (error) {
        console.error("Fetch error:", error);

        res.status(500).json({
            message: "Error fetching workouts",
            error: error.message
        });
    }
});

// DELETE API - Delete a workout
app.delete("/api/workouts/:id", async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Invalid workout ID."
            });
        }

        const deletedWorkout = await Workout.findByIdAndDelete(id);

        if (!deletedWorkout) {
            return res.status(404).json({
                message: "Workout not found."
            });
        }

        res.status(200).json({
            message: "Workout deleted successfully!",
            workout: deletedWorkout
        });

    } catch (error) {
        console.error("Delete error:", error);

        res.status(500).json({
            message: "Error deleting workout",
            error: error.message
        });
    }
});

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
mongoose
    .connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`FitTrack running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });
