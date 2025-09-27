const mongoose = require("mongoose");

const UserSchema = new mongoose.mongoose.Schema(
    {
        name: {type: String, required: true, trim: true},
        email: {type: String, required: true, unique: true, lowercase: true},
        passwordHash: {type: String, required: true},
        role: {
            type: String,
            enum: ["student","teacher","parent","mentor","admin"],
            default: "student",
        },
        age: {type: Number},
    },
    {timestamps: true}
);

module.exports = mongoose.model("User",UserSchema);