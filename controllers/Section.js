const Section = require("../models/Section");
const Course = require("../models/Course");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
const fs = require("fs");
const { OpenAI } = require("openai");
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// create section
exports.createSection = async (req, res, next) => {
  try {
    const { sectionName, courseId } = req.body;
    if (!sectionName || !courseId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "sectionName and courseId required" } });

    const newSection = await Section.create({ sectionName });
    const updated = await Course.findByIdAndUpdate(courseId, { $push: { courseContent: newSection._id } }, { new: true }).populate("courseContent");
    res.status(201).json({ success: true, message: "Section created", data: updated });
  } catch (err) {
    next(err);
  }
};

exports.addLesson = async (req, res, next) => {
  try {
    const { sectionId, title, order } = req.body;
    const video = req.files?.videoFile;

    if (!sectionId || !title || order === undefined || !video) {
      return res.status(400).json({
        error: { code: "FIELD_REQUIRED", message: "All fields including video are required" },
      });
    }

    const section = await Section.findById(sectionId);
    if (!section)
      return res.status(404).json({ error: { code: "NOT_FOUND", message: "Section not found" } });

    if (section.lessons.some(l => l.order === Number(order))) {
      return res.status(400).json({
        error: { code: "ORDER_EXISTS", message: "Lesson order must be unique within section" },
      });
    }

    const uploadedVideo = await uploadImageToCloudinary(video, process.env.FOLDER_NAME);

    const tempPath = `/tmp/${video.name}`;
    fs.writeFileSync(tempPath, video.data);

    let transcriptText = "";

    try {
      const transcription = await openai.audio.transcriptions.create({
        file: fs.createReadStream(tempPath),
        model: "whisper-1",
      });
      transcriptText = transcription.text;
    } catch (openaiErr) {
      console.error("OpenAI transcription error:", openaiErr?.response?.data || openaiErr.message);

      if (openaiErr.status === 429 || openaiErr.code === "insufficient_quota") {
        transcriptText = "[Transcript unavailable: OpenAI quota exceeded]";
      } else {
        transcriptText = "[Transcript unavailable: Transcription service error]";
      }
    }

    section.lessons.push({
      title,
      videoUrl: uploadedVideo.secure_url,
      transcript: transcriptText,
      order: Number(order),
    });

    await section.save();

    fs.unlinkSync(tempPath);

    res.status(200).json({
      success: true,
      message: "Lesson added successfully",
      transcriptStatus: transcriptText.startsWith("[") ? "partial" : "complete",
      data: section,
    });
  } catch (err) {
    console.error("Error adding lesson:", err);
    next(err);
  }
};

// update section name
exports.updateSection = async (req, res, next) => {
  try {
    const { sectionId, sectionName } = req.body;
    if (!sectionId || !sectionName) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "sectionId and sectionName required" } });

    const updated = await Section.findByIdAndUpdate(sectionId, { sectionName }, { new: true });
    res.status(200).json({ success: true, message: "Section updated", data: updated });
  } catch (err) {
    next(err);
  }
};

// delete section
exports.deleteSection = async (req, res, next) => {
  try {
    const { sectionId, courseId } = req.body;
    if (!sectionId || !courseId) return res.status(400).json({ error: { code: "FIELD_REQUIRED", message: "sectionId and courseId required" } });

    const deleted = await Section.findByIdAndDelete(sectionId);
    if (!deleted) return res.status(404).json({ error: { code: "NOT_FOUND", message: "Section not found" } });

    await Course.findByIdAndUpdate(courseId, { $pull: { courseContent: sectionId } });
    res.status(200).json({ success: true, message: "Section deleted" });
  } catch (err) {
    next(err);
  }
};
