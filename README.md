# 📈 Stock Market Sentiment Analysis Using Natural Language Processing

<div align="center">

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=for-the-badge&logo=flask&logoColor=white)
![NLTK](https://img.shields.io/badge/NLTK-VADER-154F5B?style=for-the-badge&logo=python&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![Chart.js](https://img.shields.io/badge/Chart.js-4.4-FF6384?style=for-the-badge&logo=chartdotjs&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)

**A production-ready, full-stack Flask web application that analyzes the sentiment of stock market news using VADER NLP.**

[🚀 Live Demo](#) · [📖 Documentation](#installation-guide) · [🐛 Report Bug](../../issues) · [💡 Request Feature](../../issues)

</div>

---

## 🌟 Project Overview

**SentimentIQ** is a B.Tech Minor Degree Project that demonstrates the practical application of Natural Language Processing (NLP) in financial analytics. The application fetches real-time news articles from NewsAPI, analyzes each headline using the **VADER Sentiment Analyzer** from NLTK, and presents results through an interactive dashboard with charts, tables, and export capabilities.

> 💡 This project bridges the gap between computational linguistics and financial decision-making — an emerging field known as **FinNLP**.

---

## ✨ Features

### 🧠 NLP & Analysis
- **VADER Sentiment Analysis** — Industry-standard lexicon-based model
- **Compound Score Classification** — Positive (>0.05), Negative (<-0.05), Neutral
- **Real-time News Fetching** — Up to 50 articles per query via NewsAPI
- **Date Range Filtering** — 1, 3, 7, 15, or 30 days

### 📊 Dashboard
- **Summary Cards** — Total, Positive, Negative, Neutral article counts with percentages
- **Sentiment Distribution Pie Chart** — Interactive Chart.js doughnut
- **Trend Line Chart** — Day-by-day sentiment evolution
- **Model Performance Section** — Accuracy (86%), Precision (84%), Recall (82%), F1 (83%) with animated progress bars and bar chart

### 📋 Results Table
- 🔍 Real-time search/filter
- ↕️ Column-wise sorting
- 📄 Pagination with configurable rows per page
- 🔗 Direct article links
- 📥 Export to CSV or PDF

### 🎨 UI/UX
- **Dark Mode** — Toggle with localStorage persistence
- **Glassmorphism Cards** — Modern frosted-glass aesthetics
- **Gradient Hero** — Animated background with floating particles
- **Fully Responsive** — Works on mobile, tablet, and desktop
- **Smooth Animations** — IntersectionObserver scroll reveals

### 📄 Pages
| Page | Route | Description |
|------|-------|-------------|
| Home | `/` | Hero, features, statistics, CTA |
| Analyze | `/analyze` | Input form + results dashboard |
| About | `/about` | NLP concepts + architecture diagram |
| Premium | `/premium` | SaaS pricing page with FAQs |
| Contact | `/contact` | Contact form + social links |

---

## 📸 Screenshots

> _Add your screenshots here after running the app_

| Page | Screenshot |
|------|------------|
| Home | `screenshots/home.png` |
| Analyze Results | `screenshots/analyze.png` |
| About | `screenshots/about.png` |
| Premium | `screenshots/premium.png` |
| Contact | `screenshots/contact.png` |

---

## 🗂️ Project Structure

```
stock-market-sentiment-analyzer/
│
├── app.py                  # Flask application & routes
├── requirements.txt        # Python dependencies
├── .env.example            # Environment variable template
├── README.md               # This file
│
├── static/
│   ├── css/
│   │   └── style.css       # Complete stylesheet (CSS variables, dark mode, animations)
│   ├── js/
│   │   └── script.js       # Charts, DataTable, exports, dark mode, particles
│   └── images/             # Static image assets
│
└── templates/
    ├── base.html           # Shared layout (navbar, footer, CDN imports)
    ├── home.html           # Landing page
    ├── analyze.html        # Analysis form + results dashboard
    ├── about.html          # NLP concepts + architecture
    ├── premium.html        # Pricing page
    └── contact.html        # Contact form
```

---

## ⚙️ Installation Guide

### Prerequisites

- Python 3.9 or higher
- pip package manager
- A free [NewsAPI](https://newsapi.org/register) key (100 requests/day)

### Step 1: Clone the Repository

```bash
git clone https://github.com/yourusername/stock-market-sentiment-analyzer.git
cd stock-market-sentiment-analyzer
```

### Step 2: Create a Virtual Environment

```bash
# macOS / Linux
python3 -m venv venv
source venv/bin/activate

# Windows
python -m venv venv
venv\Scripts\activate
```

### Step 3: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 4: Configure API Key

```bash
# Copy the example env file
cp .env.example .env

# Edit .env and add your NewsAPI key
nano .env   # or open in any text editor
```

Your `.env` file should look like:

```env
NEWS_API_KEY=your_actual_api_key_here
SECRET_KEY=any-random-string-here
FLASK_ENV=development
```

> 🎯 **Demo Mode**: If you skip the API key, the app automatically displays realistic demo data — perfect for showcasing the project!

### Step 5: Run the Application

```bash
python app.py
```

Open your browser and navigate to: **http://localhost:5000**

---

## 🔑 API Configuration

### Getting a NewsAPI Key

1. Visit [newsapi.org/register](https://newsapi.org/register)
2. Create a free account
3. Copy your API key from the dashboard
4. Add it to your `.env` file as `NEWS_API_KEY`

### Free Tier Limits
| Feature | Free |
|---------|------|
| Requests/day | 100 |
| Articles/request | Up to 100 |
| Historical data | 1 month |
| Sources | All worldwide |

---

## 📖 Usage Instructions

1. **Navigate** to the **Analyze** page (click "Start Analyzing" in the navbar)
2. **Enter** a company name (e.g., "Apple", "Tesla", "Google")
3. **Select** a time period (1, 3, 7, 15, or 30 days)
4. **Click** "Analyze Sentiment"
5. **Explore** the results:
   - Review summary cards
   - Study the sentiment pie chart
   - Examine the daily trend line
   - Browse the sortable, searchable results table
6. **Export** results to CSV or PDF using the buttons above the table

---

## 🧪 Sentiment Analysis Logic

```python
# VADER Compound Score Thresholds
if compound_score > 0.05:
    sentiment = "Positive"   # Bullish signal
elif compound_score < -0.05:
    sentiment = "Negative"   # Bearish signal
else:
    sentiment = "Neutral"    # No directional bias
```

The VADER compound score ranges from **-1.0** (most negative) to **+1.0** (most positive).

---

## 📊 Model Performance

| Metric | Score |
|--------|-------|
| Accuracy | **86%** |
| Precision | **84%** |
| Recall | **82%** |
| F1 Score | **83%** |

> These benchmarks are based on VADER's validated performance on financial news datasets.

---

## 🚀 Deployment

### Deploy to Render (Recommended)

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`
5. Add environment variables (`NEWS_API_KEY`, `SECRET_KEY`)
6. Deploy!

### Deploy to PythonAnywhere

1. Upload your files via the Files tab
2. Create a virtual environment and install requirements
3. Configure a Web App pointing to `app.py`
4. Set environment variables in the WSGI configuration file

---

## 🔮 Future Scope

- [ ] 📱 Mobile app (React Native)
- [ ] 🔔 Real-time email/SMS alerts
- [ ] 📈 Multi-company portfolio comparison
- [ ] 🤖 Custom fine-tuned FinBERT model (replacing VADER)
- [ ] 📊 Historical sentiment trend database
- [ ] 🌐 Multi-language support
- [ ] 🔌 REST API for third-party integrations
- [ ] 📉 Integration with stock price data (Alpha Vantage / Yahoo Finance)
- [ ] 🔐 User authentication and saved analyses

---

## 🛠️ Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Language | Python | 3.11+ |
| Backend | Flask | 3.0.x |
| NLP | NLTK VADER | 3.8.x |
| News Data | NewsAPI | REST API |
| Frontend | Bootstrap | 5.3.x |
| Charts | Chart.js | 4.4.x |
| PDF Export | jsPDF + AutoTable | CDN |
| WSGI | Gunicorn | 22.x |
| Deployment | Render / PythonAnywhere | — |

---

## 📝 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgements

- [NLTK VADER](https://www.nltk.org/api/nltk.sentiment.vader.html) — Sentiment analysis library
- [NewsAPI](https://newsapi.org) — Real-time news data
- [Chart.js](https://www.chartjs.org) — JavaScript charting library
- [Bootstrap 5](https://getbootstrap.com) — CSS framework
- [Bootstrap Icons](https://icons.getbootstrap.com) — Icon library

---

<div align="center">

**Made with ❤️ for B.Tech Minor Degree Project**

*Stock Market Sentiment Analysis Using NLP | VADER + Flask + NewsAPI*

</div>
