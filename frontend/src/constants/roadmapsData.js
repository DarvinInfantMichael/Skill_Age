export const roadmaps = {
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
            name: "OpenAI / Azure / Claude APIs",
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
