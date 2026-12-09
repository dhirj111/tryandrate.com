import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAuthorLink {
  label: string;
  url: string;
}

export interface IAuthorProfile extends Document {
  slug: string;
  name: string;
  role: string;
  bio: string;
  photoMediaId: string | null;
  links: IAuthorLink[];
  updatedAt: Date;
}

const AuthorProfileSchema = new Schema<IAuthorProfile>(
  {
    slug: { type: String, required: true, unique: true, default: "editorial", lowercase: true },
    name: { type: String, default: "" },
    role: { type: String, default: "Editor" },
    bio: { type: String, default: "" },
    photoMediaId: { type: String, default: null },
    links: {
      type: [
        {
          label: { type: String, required: true },
          url: { type: String, required: true },
        },
      ],
      default: [],
    },
  },
  { timestamps: true }
);

export const AuthorProfile: Model<IAuthorProfile> =
  mongoose.models.AuthorProfile ||
  mongoose.model<IAuthorProfile>("AuthorProfile", AuthorProfileSchema);
