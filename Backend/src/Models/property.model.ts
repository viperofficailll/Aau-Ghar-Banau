import mongoose from "mongoose";

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    type: { type: String, enum: ["Land", "House"], required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    features: { type: [String], default: [] },
    contact: { type: String, required: true, trim: true },
    ownerName: { type: String, required: true, trim: true },
    ownerEmail: { type: String, default: "" },
    image: { type: String, default: "" },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

propertySchema.virtual("id").get(function () {
  return this._id.toString();
});

propertySchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret: any) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Property = mongoose.model("Property", propertySchema);

