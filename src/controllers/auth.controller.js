const User  = require("../models/user.model");
const brcypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.register = async(req,res) => {
    try{
        const { name, email, password, role, age} = req.body;

        // check if user already exists
        const existingUser = await User.findOne({email});
        if(existingUser) return res.status(400).json({message: "User already exists"});

        // Strong password validation
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)){
            return res.status(400).json({
            message: "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character"
        });
      }

        //Hash password
        const salt = await brcypt.genSalt(10);
        const passwordHash = await brcypt.hash(password, salt);

        // create user 
        const newUser = new User({name, email, passwordHash, role, age});
        await newUser.save();

        res.status(201).json({message:"User registered successfully", userId: newUser._id});
    } catch(err){
        res.status(500).json({message: "Server error", error: err.message});
    }
};


// login
exports.login = async(req, res) => {
    try{
        const {email, password} = req.body;

        // find user
        const user = await User.findOne({email});
        if(!user) return res.status(400).json({message: "Invalid email or password"});

        // compare password
        const isMatch = await brcypt.compare(password, user.passwordHash);
        if(!isMatch) return res.status(400).json({message: "Invalid email or password"});

        // generate jwt
        const token = jwt.sign(
            {id: user._id, role: user.role},   //Payload: data to store inside the token
            process.env.JWT_SECRET,        //Secret key: used to sign the token (kept private in .env)
            {expiresIn: "1h"}           // Token will expire in 1 hour
        );

        res.json({
            message: "Login successful",
            token,
            user: {id: user._id, name: user.name, role: user.role, age: user.age},
        });
    } catch(err){
        res.status(500).json({message: "Server error", error: err.message});
    }
};