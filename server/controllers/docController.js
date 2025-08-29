import { Docs } from "../model/docSchema.js";
import { Users } from "../model/userSchema.js";
import {
  generateSummary,
  generateTags,
  semanticSearch,
  teamQA,
} from "./aiController.js";

const newDoc = async (req, res) => {
  try {
    const { title, content, userId } = req.body;
    if (!title || !content || !userId) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const user = await Users.findById({ _id: userId });
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    const doc = await Docs.create({ title, content, createdBy: userId });
    return res.status(201).json({ data: doc, message: "Document created" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDocs = async (req, res) => {
  try {
    const { userId } = req.params;
    const docs = await Docs.find({ createdBy: userId });
    return res.status(200).json({ data: docs, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateDoc = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    if (!title || !content) {
      return res.status(400).json({ message: "All fields are required" });
    }
    const doc = await Docs.updateOne({ _id: id }, { $set: { title, content } });
    return res.status(200).json({ message: "Document updated" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteDoc = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Docs.deleteOne({ _id: id });
    return res.status(200).json({ data: doc, message: "Document deleted" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDocSummary = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Docs.findById({ _id: id });
    if (!doc) {
      return res.status(404).json({ message: "Document not found" });
    }
    const summary = await generateSummary(doc.content);
    doc.summary = summary;
    await doc.save();
    return res.status(200).json({ data: doc, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDocsTags = async (req, res) => {
  try {
    const { id } = req.params;
    const doc = await Docs.findById({ _id: id });
    if (!doc) {
      return res.status(404).json({ message: "Document not found" });
    }
    const tags = await generateTags(doc.content);
    doc.tags = tags;
    await doc.save();
    return res.status(200).json({ data: doc, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDocSearch = async (req, res) => {
  try {
    const { query } = req.body;
    if (!query) {
      return res.status(400).json({ message: "Query is required" });
    }
    const docs = await Docs.find({});
    const result = await semanticSearch(query, docs);
    return res.status(200).json({ data: result, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getDocQA = async (req, res) => {
  try {
    const { question } = req.body;
    if (!question) {
      return res.status(400).json({ message: "Query is required" });
    }
    const docs = await Docs.find({}).limit(5);
    const result = await teamQA(question, docs);
    return res.status(200).json({ data: result, message: "Success" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export {
  newDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  getDocSummary,
  getDocsTags,
  getDocSearch,
  getDocQA,
};
