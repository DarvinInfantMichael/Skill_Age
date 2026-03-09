/**
 * Test script for RAG implementation
 * Run with: node backend/src/tests/test-rag.js
 *
 * Make sure to:
 * 1. Have MongoDB running
 * 2. Have test student data seeded
 * 3. Set AZURE_OPENAI_API_KEY in .env
 */

const mongoose = require("mongoose");
require("dotenv").config();

const ragService = require("../services/ragService");
const { rankDocuments, extractKeywords } = require("../utils/embeddingUtils");

// Test data
const testDocuments = [
  {
    id: 1,
    text: "Learn React and JavaScript for frontend development. Build interactive web applications.",
  },
  {
    id: 2,
    text: "Backend development with Node.js and Express. Create REST APIs and microservices.",
  },
  {
    id: 3,
    text: "Machine learning with Python. Build AI models using TensorFlow and PyTorch.",
  },
  {
    id: 4,
    text: "Mobile app development with React Native. Create cross-platform mobile applications.",
  },
  {
    id: 5,
    text: "DevOps and cloud computing with AWS, Docker, and Kubernetes. Deploy scalable applications.",
  },
];

async function testEmbeddingUtils() {
  console.log("\n=== Testing Embedding Utils ===\n");

  // Test keyword extraction
  const sampleText =
    "I want to learn machine learning and artificial intelligence for data science projects";
  const keywords = extractKeywords(sampleText, 5);
  console.log("Keywords extracted:", keywords);

  // Test document ranking
  const query = "I want to learn backend development";
  const rankedDocs = rankDocuments(query, testDocuments, 3);

  console.log("\nTop 3 documents for query:", query);
  rankedDocs.forEach((doc, idx) => {
    console.log(
      `${idx + 1}. [Score: ${doc.relevanceScore.toFixed(3)}] ${doc.text.substring(0, 60)}...`,
    );
  });

  // Test with different query
  const query2 = "cloud deployment and containers";
  const rankedDocs2 = rankDocuments(query2, testDocuments, 3);

  console.log("\nTop 3 documents for query:", query2);
  rankedDocs2.forEach((doc, idx) => {
    console.log(
      `${idx + 1}. [Score: ${doc.relevanceScore.toFixed(3)}] ${doc.text.substring(0, 60)}...`,
    );
  });
}

async function testRAGService(testUserId) {
  console.log("\n=== Testing RAG Service ===\n");

  try {
    // Connect to MongoDB
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/skillsage",
    );
    console.log("✓ Connected to MongoDB");

    // Test 1: Retrieve full student context
    console.log("\n1. Testing retrieveStudentContext...");
    const fullContext = await ragService.retrieveStudentContext(testUserId);
    console.log("✓ Retrieved context with sections:");
    console.log("  - Profile:", fullContext.profile ? "✓" : "✗");
    console.log(
      "  - Academic Records:",
      fullContext.academicRecords?.length || 0,
    );
    console.log("  - Skill Projects:", fullContext.skillProjects?.length || 0);
    console.log("  - Assignments:", fullContext.assignments?.length || 0);
    console.log(
      "  - Placement Drives:",
      fullContext.placementDrives?.length || 0,
    );

    // Test 2: Get relevant context with query
    console.log("\n2. Testing getRelevantContext with placement query...");
    const placementContext = await ragService.getRelevantContext(
      testUserId,
      "What companies should I apply to for placement?",
    );
    console.log("✓ Retrieved relevant context");
    console.log(
      "  Includes placement drives:",
      placementContext.placementDrives ? "✓" : "✗",
    );
    console.log("  Includes profile:", placementContext.profile ? "✓" : "✗");

    // Test 3: Generate context string
    console.log("\n3. Testing generateContextString...");
    const contextString = ragService.generateContextString(fullContext);
    console.log("✓ Generated context string");
    console.log("  Length:", contextString.length, "characters");
    console.log("  Preview:", contextString.substring(0, 200) + "...\n");

    // Test 4: Generate recommendations
    console.log("\n4. Testing generateRecommendations...");
    const recommendations =
      await ragService.generateRecommendations(testUserId);
    console.log("✓ Generated recommendations:", recommendations.length);
    recommendations.forEach((rec, idx) => {
      console.log(
        `  ${idx + 1}. [${rec.type}] ${rec.title} (${rec.priority} priority)`,
      );
    });

    await mongoose.disconnect();
    console.log("\n✓ Disconnected from MongoDB");
  } catch (error) {
    console.error("✗ Error testing RAG service:", error.message);
    await mongoose.disconnect();
  }
}

async function runAllTests() {
  console.log("╔════════════════════════════════════════╗");
  console.log("║     RAG Implementation Test Suite     ║");
  console.log("╚════════════════════════════════════════╝");

  // Test embedding utilities (no DB required)
  await testEmbeddingUtils();

  // Test RAG service (requires DB and test user)
  const testUserId = process.argv[2];

  if (testUserId) {
    await testRAGService(testUserId);
  } else {
    console.log("\n=== Skipping RAG Service Tests ===");
    console.log("To test RAG service, provide a test user ID:");
    console.log("node backend/src/tests/test-rag.js <userId>");
  }

  console.log("\n✅ All tests completed!\n");
}

// Run tests
runAllTests().catch(console.error);
