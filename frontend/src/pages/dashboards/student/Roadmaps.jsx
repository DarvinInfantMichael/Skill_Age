import { useEffect, useState } from "react";
import DashboardSidebar from "../../../components/dashboard/DashboardSidebar";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Briefcase,
  MessageSquare,
  Settings,
  FileText,
  Map,
  ChevronDown,
  ChevronRight,
  CheckCircle,
  Circle,
  Star,
  ExternalLink,
  ArrowRight,
} from "lucide-react";
import { profileService } from "../../../services";

// ========== ROADMAP DATA ==========
const roadmaps = {
  fullstack: {
    title: "Full Stack Developer",
    emoji: "🌐",
    description: "Master frontend, backend, databases, and deployment",
    color: "blue",
    gradient: "from-blue-500 to-cyan-500",
    stages: [
      {
        title: "Internet & Fundamentals",
        icon: "🌍",
        topics: [
          {
            name: "How the Internet Works",
            resources: ["MDN Web Docs", "CS50 Lectures"],
            type: "essential",
          },
          {
            name: "HTTP/HTTPS & APIs",
            resources: ["RESTful API Design"],
            type: "essential",
          },
          {
            name: "DNS, Hosting, Domain Names",
            resources: ["Cloudflare Learning"],
            type: "essential",
          },
          {
            name: "Browsers & How They Work",
            resources: ["web.dev"],
            type: "recommended",
          },
        ],
      },
      {
        title: "HTML & CSS",
        icon: "🎨",
        topics: [
          {
            name: "Semantic HTML5",
            resources: ["MDN HTML Guide"],
            type: "essential",
          },
          {
            name: "CSS Flexbox & Grid",
            resources: ["CSS Tricks", "Flexbox Froggy"],
            type: "essential",
          },
          {
            name: "Responsive Design",
            resources: ["freeCodeCamp"],
            type: "essential",
          },
          {
            name: "CSS Frameworks (Tailwind/Bootstrap)",
            resources: ["Tailwind Docs"],
            type: "recommended",
          },
          {
            name: "CSS Animations & Transitions",
            resources: ["Animate.css"],
            type: "optional",
          },
        ],
      },
      {
        title: "JavaScript",
        icon: "⚡",
        topics: [
          {
            name: "ES6+ Syntax & Features",
            resources: ["JavaScript.info"],
            type: "essential",
          },
          {
            name: "DOM Manipulation",
            resources: ["MDN DOM Guide"],
            type: "essential",
          },
          {
            name: "Async JS: Promises, Async/Await",
            resources: ["JavaScript.info"],
            type: "essential",
          },
          {
            name: "Fetch API & AJAX",
            resources: ["MDN Fetch"],
            type: "essential",
          },
          {
            name: "TypeScript",
            resources: ["TypeScript Handbook"],
            type: "recommended",
          },
        ],
      },
      {
        title: "Frontend Framework",
        icon: "⚛️",
        topics: [
          {
            name: "React.js (Recommended)",
            resources: ["React Docs", "Full React Course"],
            type: "essential",
          },
          {
            name: "State Management (Context/Redux)",
            resources: ["Redux Toolkit"],
            type: "essential",
          },
          {
            name: "React Router",
            resources: ["React Router Docs"],
            type: "essential",
          },
          {
            name: "Next.js (SSR/SSG)",
            resources: ["Next.js Docs"],
            type: "recommended",
          },
          {
            name: "Vue.js or Angular (Alternative)",
            resources: ["Vue Docs"],
            type: "optional",
          },
        ],
      },
      {
        title: "Backend Development",
        icon: "🔧",
        topics: [
          {
            name: "Node.js & Express.js",
            resources: ["Node.js Docs", "Express Guide"],
            type: "essential",
          },
          {
            name: "RESTful API Design",
            resources: ["REST API Best Practices"],
            type: "essential",
          },
          {
            name: "Authentication (JWT, OAuth)",
            resources: ["JWT.io"],
            type: "essential",
          },
          {
            name: "Python (Django/FastAPI)",
            resources: ["Django Docs"],
            type: "recommended",
          },
          { name: "GraphQL", resources: ["GraphQL.org"], type: "optional" },
        ],
      },
      {
        title: "Databases",
        icon: "🗄️",
        topics: [
          {
            name: "MongoDB (NoSQL)",
            resources: ["MongoDB University"],
            type: "essential",
          },
          {
            name: "PostgreSQL/MySQL (SQL)",
            resources: ["PostgreSQL Tutorial"],
            type: "essential",
          },
          {
            name: "ORMs (Mongoose, Prisma)",
            resources: ["Prisma Docs"],
            type: "recommended",
          },
          {
            name: "Redis (Caching)",
            resources: ["Redis Docs"],
            type: "optional",
          },
        ],
      },
      {
        title: "DevOps & Deployment",
        icon: "🚀",
        topics: [
          {
            name: "Git & GitHub",
            resources: ["Pro Git Book"],
            type: "essential",
          },
          {
            name: "Linux Command Line",
            resources: ["Linux Journey"],
            type: "essential",
          },
          { name: "Docker", resources: ["Docker Docs"], type: "recommended" },
          {
            name: "CI/CD (GitHub Actions)",
            resources: ["GitHub Actions Docs"],
            type: "recommended",
          },
          {
            name: "AWS/GCP/Azure Basics",
            resources: ["AWS Free Tier"],
            type: "recommended",
          },
          {
            name: "Nginx & Reverse Proxy",
            resources: ["Nginx Docs"],
            type: "optional",
          },
        ],
      },
    ],
  },
  datascientist: {
    title: "Data Scientist",
    emoji: "📊",
    description: "Statistics, ML, data analysis, and visualization",
    color: "green",
    gradient: "from-green-500 to-emerald-500",
    stages: [
      {
        title: "Mathematics & Statistics",
        icon: "📐",
        topics: [
          {
            name: "Linear Algebra",
            resources: ["3Blue1Brown", "Khan Academy"],
            type: "essential",
          },
          {
            name: "Probability & Statistics",
            resources: ["StatQuest"],
            type: "essential",
          },
          {
            name: "Calculus (Derivatives, Integrals)",
            resources: ["Khan Academy"],
            type: "essential",
          },
          {
            name: "Hypothesis Testing",
            resources: ["StatQuest"],
            type: "recommended",
          },
        ],
      },
      {
        title: "Python Programming",
        icon: "🐍",
        topics: [
          {
            name: "Python Fundamentals",
            resources: ["Python.org", "Automate the Boring Stuff"],
            type: "essential",
          },
          { name: "NumPy", resources: ["NumPy Docs"], type: "essential" },
          {
            name: "Pandas",
            resources: ["Pandas Docs", "10 Minutes to Pandas"],
            type: "essential",
          },
          {
            name: "Matplotlib & Seaborn",
            resources: ["Matplotlib Guide"],
            type: "essential",
          },
          {
            name: "Jupyter Notebooks",
            resources: ["Jupyter Docs"],
            type: "essential",
          },
        ],
      },
      {
        title: "Data Wrangling & EDA",
        icon: "🔍",
        topics: [
          {
            name: "Data Cleaning Techniques",
            resources: ["Kaggle Courses"],
            type: "essential",
          },
          {
            name: "Exploratory Data Analysis",
            resources: ["EDA Guide"],
            type: "essential",
          },
          {
            name: "Feature Engineering",
            resources: ["Feature Engineering Book"],
            type: "essential",
          },
          {
            name: "SQL for Data Analysis",
            resources: ["Mode Analytics SQL"],
            type: "essential",
          },
          {
            name: "Web Scraping (BeautifulSoup)",
            resources: ["BS4 Docs"],
            type: "optional",
          },
        ],
      },
      {
        title: "Machine Learning",
        icon: "🤖",
        topics: [
          {
            name: "Supervised Learning (Regression, Classification)",
            resources: ["Andrew Ng ML Course"],
            type: "essential",
          },
          {
            name: "Unsupervised Learning (Clustering, PCA)",
            resources: ["Scikit-learn Docs"],
            type: "essential",
          },
          {
            name: "Scikit-learn",
            resources: ["Scikit-learn Tutorials"],
            type: "essential",
          },
          {
            name: "Model Evaluation & Validation",
            resources: ["Cross-Validation Guide"],
            type: "essential",
          },
          {
            name: "Ensemble Methods (RF, XGBoost)",
            resources: ["XGBoost Docs"],
            type: "recommended",
          },
        ],
      },
      {
        title: "Deep Learning",
        icon: "🧠",
        topics: [
          {
            name: "Neural Network Fundamentals",
            resources: ["3Blue1Brown DL"],
            type: "essential",
          },
          {
            name: "TensorFlow / PyTorch",
            resources: ["PyTorch Tutorials"],
            type: "essential",
          },
          {
            name: "CNNs (Computer Vision)",
            resources: ["CS231n"],
            type: "recommended",
          },
          {
            name: "RNNs & LSTMs (Sequences)",
            resources: ["Colah Blog"],
            type: "recommended",
          },
          {
            name: "Transfer Learning",
            resources: ["Hugging Face"],
            type: "recommended",
          },
        ],
      },
      {
        title: "Data Visualization & BI",
        icon: "📈",
        topics: [
          {
            name: "Advanced Matplotlib/Plotly",
            resources: ["Plotly Docs"],
            type: "essential",
          },
          {
            name: "Tableau / Power BI",
            resources: ["Tableau Public"],
            type: "recommended",
          },
          {
            name: "Dashboard Design Principles",
            resources: ["Storytelling with Data"],
            type: "recommended",
          },
          {
            name: "D3.js (Web Visualizations)",
            resources: ["D3.js Docs"],
            type: "optional",
          },
        ],
      },
      {
        title: "MLOps & Deployment",
        icon: "🏭",
        topics: [
          {
            name: "Flask/FastAPI for ML APIs",
            resources: ["FastAPI Docs"],
            type: "essential",
          },
          {
            name: "Model Serialization (Pickle, ONNX)",
            resources: ["ONNX Docs"],
            type: "recommended",
          },
          {
            name: "MLflow / Weights & Biases",
            resources: ["MLflow Docs"],
            type: "recommended",
          },
          {
            name: "Docker for ML",
            resources: ["Docker ML Guide"],
            type: "optional",
          },
          {
            name: "Cloud ML (AWS SageMaker, GCP Vertex)",
            resources: ["AWS ML"],
            type: "optional",
          },
        ],
      },
    ],
  },
  aiengineer: {
    title: "AI Engineer",
    emoji: "🧠",
    description: "LLMs, generative AI, NLP, and production AI systems",
    color: "purple",
    gradient: "from-purple-500 to-pink-500",
    stages: [
      {
        title: "Programming & Foundations",
        icon: "💻",
        topics: [
          {
            name: "Python (Advanced)",
            resources: ["Python Cookbook"],
            type: "essential",
          },
          {
            name: "Data Structures & Algorithms",
            resources: ["LeetCode", "NeetCode"],
            type: "essential",
          },
          {
            name: "Linear Algebra & Calculus",
            resources: ["3Blue1Brown"],
            type: "essential",
          },
          {
            name: "Git & Version Control",
            resources: ["Pro Git"],
            type: "essential",
          },
        ],
      },
      {
        title: "Machine Learning",
        icon: "📊",
        topics: [
          {
            name: "Supervised & Unsupervised Learning",
            resources: ["Andrew Ng Course"],
            type: "essential",
          },
          {
            name: "Scikit-learn & Feature Engineering",
            resources: ["Scikit-learn Docs"],
            type: "essential",
          },
          {
            name: "Model Training & Evaluation",
            resources: ["Kaggle Competitions"],
            type: "essential",
          },
          {
            name: "Optimization Algorithms",
            resources: ["Optimization Course"],
            type: "recommended",
          },
        ],
      },
      {
        title: "Deep Learning & Neural Networks",
        icon: "🧬",
        topics: [
          {
            name: "PyTorch (Recommended)",
            resources: ["PyTorch Tutorials"],
            type: "essential",
          },
          {
            name: "CNNs, RNNs, Transformers",
            resources: ["CS231n", "CS224n"],
            type: "essential",
          },
          {
            name: "Attention Mechanism",
            resources: ["Attention Is All You Need"],
            type: "essential",
          },
          {
            name: "GANs (Generative Adversarial Networks)",
            resources: ["GAN Lab"],
            type: "recommended",
          },
          {
            name: "Diffusion Models",
            resources: ["Hugging Face Diffusers"],
            type: "recommended",
          },
        ],
      },
      {
        title: "NLP & Large Language Models",
        icon: "📝",
        topics: [
          {
            name: "Text Processing & Tokenization",
            resources: ["NLTK", "SpaCy"],
            type: "essential",
          },
          {
            name: "Transformer Architecture",
            resources: ["The Illustrated Transformer"],
            type: "essential",
          },
          {
            name: "Hugging Face Transformers",
            resources: ["HF Course"],
            type: "essential",
          },
          {
            name: "Fine-Tuning LLMs (LoRA, QLoRA)",
            resources: ["HF PEFT"],
            type: "essential",
          },
          {
            name: "Prompt Engineering",
            resources: ["OpenAI Cookbook"],
            type: "essential",
          },
        ],
      },
      {
        title: "Generative AI & LLM Apps",
        icon: "✨",
        topics: [
          {
            name: "OpenAI / Gemini / Claude APIs",
            resources: ["API Docs"],
            type: "essential",
          },
          {
            name: "LangChain / LlamaIndex",
            resources: ["LangChain Docs"],
            type: "essential",
          },
          {
            name: "RAG (Retrieval Augmented Generation)",
            resources: ["RAG Paper"],
            type: "essential",
          },
          {
            name: "Vector Databases (Pinecone, Chroma)",
            resources: ["Pinecone Docs"],
            type: "essential",
          },
          {
            name: "AI Agents & Tool Use",
            resources: ["LangGraph"],
            type: "recommended",
          },
          {
            name: "Multimodal AI (Vision + Text)",
            resources: ["GPT-4V Guide"],
            type: "recommended",
          },
        ],
      },
      {
        title: "MLOps & Production AI",
        icon: "🏗️",
        topics: [
          {
            name: "Model Serving (FastAPI, vLLM)",
            resources: ["vLLM Docs"],
            type: "essential",
          },
          {
            name: "Docker & Kubernetes for ML",
            resources: ["K8s ML Guide"],
            type: "essential",
          },
          {
            name: "Model Monitoring & Observability",
            resources: ["Evidently AI"],
            type: "recommended",
          },
          {
            name: "CI/CD for ML Pipelines",
            resources: ["GitHub Actions"],
            type: "recommended",
          },
          {
            name: "Cost Optimization & Scaling",
            resources: ["ML System Design"],
            type: "optional",
          },
        ],
      },
      {
        title: "Ethics, Safety & Research",
        icon: "🛡️",
        topics: [
          {
            name: "AI Safety & Alignment",
            resources: ["Anthropic Research"],
            type: "essential",
          },
          {
            name: "Bias & Fairness in AI",
            resources: ["Google AI Principles"],
            type: "essential",
          },
          {
            name: "Red Teaming & Security",
            resources: ["OWASP LLM"],
            type: "recommended",
          },
          {
            name: "Reading Research Papers",
            resources: ["ArXiv", "Papers With Code"],
            type: "recommended",
          },
        ],
      },
    ],
  },
};

// ========== COMPONENT ==========
export default function Roadmaps() {
  const [activeRoadmap, setActiveRoadmap] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("roadmap_active_track") || '"fullstack"',
      );
    } catch {
      return "fullstack";
    }
  });
  const [expandedStages, setExpandedStages] = useState({});
  const [completedTopics, setCompletedTopics] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("roadmap_progress") || "{}");
    } catch {
      return {};
    }
  });
  const [syncState, setSyncState] = useState("idle");
  const [syncMessage, setSyncMessage] = useState("");

  const menuItems = [
    { icon: LayoutDashboard, label: "Dashboard", path: "/dashboard/student" },
    {
      icon: BookOpen,
      label: "Academics",
      path: "/dashboard/student/academics",
    },
    {
      icon: Award,
      label: "Skills & Projects",
      path: "/dashboard/student/skills",
    },
    { icon: FileText, label: "Resume", path: "/dashboard/student/resume" },
    { icon: Map, label: "Roadmaps", path: "/dashboard/student/roadmaps" },
    {
      icon: Briefcase,
      label: "Placements",
      path: "/dashboard/student/placements",
    },
    {
      icon: MessageSquare,
      label: "AI Assistant",
      path: "/dashboard/student/assistant",
    },
    { icon: Settings, label: "Settings", path: "/dashboard/student/settings" },
  ];

  const roadmap = roadmaps[activeRoadmap];

  useEffect(() => {
    const loadProgress = async () => {
      try {
        setSyncState("syncing");
        const response = await profileService.getRoadmapProgress();
        const serverData = response.data?.data || {};
        const serverTrack = serverData.selectedTrack;
        const serverCompletedTopics = serverData.completedTopics || {};

        if (serverTrack && roadmaps[serverTrack]) {
          setActiveRoadmap(serverTrack);
          localStorage.setItem(
            "roadmap_active_track",
            JSON.stringify(serverTrack),
          );
        }

        setCompletedTopics(serverCompletedTopics);
        localStorage.setItem(
          "roadmap_progress",
          JSON.stringify(serverCompletedTopics),
        );
        setSyncState("synced");
        setSyncMessage("Progress synced");
      } catch {
        setSyncState("offline");
        setSyncMessage("Using local progress cache");
      }
    };

    loadProgress();
  }, []);

  const persistRoadmapProgress = async (selectedTrack, topicsMap) => {
    localStorage.setItem("roadmap_active_track", JSON.stringify(selectedTrack));
    localStorage.setItem("roadmap_progress", JSON.stringify(topicsMap));

    try {
      setSyncState("syncing");
      await profileService.updateRoadmapProgress({
        selectedTrack,
        completedTopics: topicsMap,
      });
      setSyncState("synced");
      setSyncMessage("Progress saved");
    } catch {
      setSyncState("offline");
      setSyncMessage("Saved locally. Will sync when API is available");
    }
  };

  const toggleStage = (idx) => {
    setExpandedStages((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const toggleTopic = (stageIdx, topicIdx) => {
    const key = `${activeRoadmap}-${stageIdx}-${topicIdx}`;
    setCompletedTopics((prev) => {
      const updated = { ...prev, [key]: !prev[key] };
      persistRoadmapProgress(activeRoadmap, updated);
      return updated;
    });
  };

  const handleRoadmapChange = (nextRoadmap) => {
    setActiveRoadmap(nextRoadmap);
    setExpandedStages({});
    persistRoadmapProgress(nextRoadmap, completedTopics);
  };

  const isCompleted = (stageIdx, topicIdx) => {
    return !!completedTopics[`${activeRoadmap}-${stageIdx}-${topicIdx}`];
  };

  const getStageProgress = (stageIdx, stage) => {
    const total = stage.topics.length;
    const done = stage.topics.filter((_, i) => isCompleted(stageIdx, i)).length;
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  const getTotalProgress = () => {
    let total = 0,
      done = 0;
    roadmap.stages.forEach((stage, si) => {
      stage.topics.forEach((_, ti) => {
        total++;
        if (isCompleted(si, ti)) done++;
      });
    });
    return {
      done,
      total,
      pct: total > 0 ? Math.round((done / total) * 100) : 0,
    };
  };

  const totalProgress = getTotalProgress();

  const typeColors = {
    essential: {
      bg: "bg-red-50 border-red-200",
      text: "text-red-700",
      badge: "bg-red-100 text-red-700",
    },
    recommended: {
      bg: "bg-yellow-50 border-yellow-200",
      text: "text-yellow-700",
      badge: "bg-yellow-100 text-yellow-700",
    },
    optional: {
      bg: "bg-gray-50 border-gray-200",
      text: "text-gray-600",
      badge: "bg-gray-100 text-gray-600",
    },
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <DashboardSidebar role="student" menuItems={menuItems} />

      <div className="dashboard-content">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Learning Roadmaps 🗺️</h1>
          <p className="text-gray-600">
            Interactive career roadmaps inspired by roadmap.sh — track your
            progress
          </p>
          <p
            className={`text-xs mt-2 ${
              syncState === "offline"
                ? "text-orange-600"
                : syncState === "syncing"
                  ? "text-blue-600"
                  : "text-green-600"
            }`}
          >
            {syncState === "syncing" ? "Syncing progress..." : syncMessage}
          </p>
        </div>

        {/* Roadmap Selector */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {Object.entries(roadmaps).map(([key, rm]) => (
            <button
              key={key}
              onClick={() => handleRoadmapChange(key)}
              className={`p-5 rounded-xl border-2 text-left transition-all ${
                activeRoadmap === key
                  ? `border-${rm.color}-500 bg-gradient-to-br ${rm.gradient} text-white shadow-lg`
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow"
              }`}
            >
              <div className="text-3xl mb-2">{rm.emoji}</div>
              <h3 className="text-lg font-bold">{rm.title}</h3>
              <p
                className={`text-sm mt-1 ${activeRoadmap === key ? "text-white/80" : "text-gray-600"}`}
              >
                {rm.description}
              </p>
              <div className="mt-3 text-xs font-semibold">
                {rm.stages.length} stages •{" "}
                {rm.stages.reduce((a, s) => a + s.topics.length, 0)} topics
              </div>
            </button>
          ))}
        </div>

        {/* Progress Banner */}
        <div
          className={`card bg-gradient-to-r ${roadmap.gradient} text-white mb-8`}
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-2xl font-bold">
                {roadmap.emoji} {roadmap.title} Roadmap
              </h2>
              <p className="text-white/80 text-sm">
                {totalProgress.done} of {totalProgress.total} topics completed
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl font-black">{totalProgress.pct}%</div>
              <p className="text-xs text-white/80">Progress</p>
            </div>
          </div>
          <div className="bg-white/20 rounded-full h-3">
            <div
              className="bg-white h-3 rounded-full transition-all duration-500"
              style={{ width: `${totalProgress.pct}%` }}
            ></div>
          </div>
          <div className="flex gap-4 mt-3 text-xs">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-red-300 rounded-full"></span>{" "}
              Essential
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-yellow-300 rounded-full"></span>{" "}
              Recommended
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 bg-gray-300 rounded-full"></span>{" "}
              Optional
            </span>
          </div>
        </div>

        {/* Roadmap Stages */}
        <div className="space-y-4">
          {roadmap.stages.map((stage, stageIdx) => {
            const progress = getStageProgress(stageIdx, stage);
            const isExpanded = expandedStages[stageIdx] !== false; // default open

            return (
              <div key={stageIdx} className="card overflow-hidden">
                {/* Stage Header */}
                <button
                  onClick={() => toggleStage(stageIdx)}
                  className="w-full flex items-center justify-between p-0 bg-transparent"
                >
                  <div className="flex items-center gap-4">
                    {/* Stage Number */}
                    <div
                      className={`w-12 h-12 rounded-xl bg-gradient-to-br ${roadmap.gradient} flex items-center justify-center text-white font-bold text-lg shadow`}
                    >
                      {stageIdx + 1}
                    </div>
                    <div className="text-left">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <span>{stage.icon}</span>
                        {stage.title}
                        {progress.pct === 100 && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {progress.done}/{progress.total} completed
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    {/* Mini progress bar */}
                    <div className="hidden md:block w-32">
                      <div className="bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full bg-gradient-to-r ${roadmap.gradient} transition-all`}
                          style={{ width: `${progress.pct}%` }}
                        ></div>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-600">
                      {progress.pct}%
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </button>

                {/* Stage Topics */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                    {stage.topics.map((topic, topicIdx) => {
                      const completed = isCompleted(stageIdx, topicIdx);
                      const colors = typeColors[topic.type];
                      return (
                        <div
                          key={topicIdx}
                          className={`flex items-center gap-3 p-3 rounded-lg border ${completed ? "bg-green-50 border-green-200" : colors.bg} transition-all`}
                        >
                          <button
                            onClick={() => toggleTopic(stageIdx, topicIdx)}
                            className="flex-shrink-0"
                          >
                            {completed ? (
                              <CheckCircle className="w-6 h-6 text-green-500" />
                            ) : (
                              <Circle className="w-6 h-6 text-gray-300 hover:text-gray-500 transition-colors" />
                            )}
                          </button>
                          <div className="flex-1">
                            <span
                              className={`font-medium text-sm ${completed ? "line-through text-gray-500" : "text-gray-800"}`}
                            >
                              {topic.name}
                            </span>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {topic.resources.map((res, ri) => (
                                <span
                                  key={ri}
                                  className="px-2 py-0.5 bg-white rounded text-xs text-gray-600 border border-gray-200"
                                >
                                  📖 {res}
                                </span>
                              ))}
                            </div>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold flex-shrink-0 ${colors.badge}`}
                          >
                            {topic.type}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Connector arrow to next stage */}
                {stageIdx < roadmap.stages.length - 1 && (
                  <div className="flex justify-center mt-4 -mb-6 relative z-10">
                    <ArrowRight
                      className={`w-6 h-6 rotate-90 text-${roadmap.color}-400`}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Completion message */}
        {totalProgress.pct === 100 && (
          <div className="card mt-8 bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-300 text-center">
            <Star className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">🎉 Roadmap Complete!</h2>
            <p className="text-gray-700">
              You've completed the {roadmap.title} roadmap. Amazing work!
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
