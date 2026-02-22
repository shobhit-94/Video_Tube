import mongoose from 'mongoose';
const subscriptionschema = new mongoose.Schema({

    channelownerid: {
        type: mongoose.Schema.Types.ObjectId,//who is subscribing the channel
        ref: "User"
    }
    ,
    subscriber: [{
        type: mongoose.Schema.Types.ObjectId,//who is subscribing the channel
        ref: "User"
    }],
    channelname: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    avatar: {
        type: String,
        // required: true
    }
}/*, { autoCreate: true }*/, { timestamps: true });
const subscriptions = mongoose.model("subscriptions", subscriptionschema)
export default subscriptions;
/*
const subscriptionsSchema = new mongoose.Schema({
 // schema definition
}, { autoCreate: true });*/