import { Document, Schema, model } from "mongoose";
import bcrypt from "bcryptjs";

export interface IUser extends Document {
    email: string;
    passwordHash: string;
    name?: string;
    comparePassword(password: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        name: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true },
);

userSchema.methods.comparePassword = function (
    this: IUser,
    password: string,
): Promise<boolean> {
    return bcrypt.compare(password, this.passwordHash);
};

const User = model<IUser>("User", userSchema);

export default User;
