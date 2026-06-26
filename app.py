"""
Stock Market Sentiment Analysis Using Natural Language Processing
Flask Backend Application
"""

import os
import io
import csv
import json
import datetime
import requests
import nltk
from flask import Flask, render_template, request, jsonify, send_file, redirect, url_for, flash
from dotenv import load_dotenv
from nltk.sentiment.vader import SentimentIntensityAnalyzer

# Load environment variables
load_dotenv()

# Download VADER lexicon if not already present
try:
    nltk.data.find('sentiment/vader_lexicon.zip')
except LookupError:
    nltk.download('vader_lexicon', quiet=True)

app = Flask(__name__)
app.secret_key = os.getenv('SECRET_KEY', 'stock-sentiment-secret-2024')

# Initialize VADER
sia = SentimentIntensityAnalyzer()

# NewsAPI Configuration
NEWS_API_KEY = os.getenv('NEWS_API_KEY', '')
NEWS_API_BASE = 'https://newsapi.org/v2/everything'

# ─────────────────────────────────────────────────────────────────────────────
# Helper Functions
# ─────────────────────────────────────────────────────────────────────────────

def get_sentiment_label(score: float) -> str:
    """Classify compound sentiment score into Positive / Negative / Neutral."""
    if score > 0.05:
        return 'Positive'
    elif score < -0.05:
        return 'Negative'
    else:
        return 'Neutral'


def fetch_news(company: str, days: int) -> list[dict]:
    """
    Fetch news articles from NewsAPI for a given company and date range.
    Returns list of article dicts or demo data if API key missing.
    """
    if not NEWS_API_KEY or NEWS_API_KEY == 'your_newsapi_key_here':
        return get_demo_data(company)

    from_date = (datetime.datetime.now() - datetime.timedelta(days=days)).strftime('%Y-%m-%d')
    to_date = datetime.datetime.now().strftime('%Y-%m-%d')

    params = {
        'q': company,
        'from': from_date,
        'to': to_date,
        'language': 'en',
        'sortBy': 'relevancy',
        'pageSize': 50,
        'apiKey': NEWS_API_KEY,
    }

    try:
        response = requests.get(NEWS_API_BASE, params=params, timeout=10)
        response.raise_for_status()
        data = response.json()

        if data.get('status') != 'ok':
            return get_demo_data(company, error=data.get('message', 'API error'))

        articles = data.get('articles', [])
        if not articles:
            return []

        results = []
        for article in articles:
            headline = article.get('title', '') or ''
            description = article.get('description', '') or ''
            text = f"{headline}. {description}"
            scores = sia.polarity_scores(text)
            compound = round(scores['compound'], 4)
            sentiment = get_sentiment_label(compound)
            pub_date = article.get('publishedAt', '')[:10] if article.get('publishedAt') else ''

            results.append({
                'headline': headline,
                'description': description,
                'score': compound,
                'sentiment': sentiment,
                'url': article.get('url', '#'),
                'source': article.get('source', {}).get('name', 'Unknown'),
                'date': pub_date,
                'image': article.get('urlToImage', ''),
            })

        return results

    except requests.exceptions.ConnectionError:
        return get_demo_data(company, error='Network connection failed')
    except requests.exceptions.Timeout:
        return get_demo_data(company, error='Request timed out')
    except requests.exceptions.HTTPError as e:
        return get_demo_data(company, error=str(e))
    except Exception as e:
        return get_demo_data(company, error=str(e))


def get_demo_data(company: str, error: str = None) -> list[dict]:
    """Return realistic demo articles when API key is not configured."""
    demo_headlines = [
        (f"{company} reports record quarterly profits, beating analyst expectations", 0.82),
        (f"{company} stock surges 8% after strong earnings report", 0.76),
        (f"Investors bullish on {company} as growth trajectory continues", 0.65),
        (f"{company} announces strategic partnership to expand market share", 0.58),
        (f"{company} CEO confident about future outlook, plans major expansion", 0.61),
        (f"{company} shares fall sharply amid market uncertainty and rising costs", -0.71),
        (f"Analysts downgrade {company} stock citing slowing revenue growth", -0.63),
        (f"{company} faces regulatory scrutiny over data privacy concerns", -0.54),
        (f"Supply chain disruptions hurt {company} quarterly performance", -0.48),
        (f"{company} reports disappointing guidance, stock drops 5%", -0.69),
        (f"{company} board meeting scheduled for next quarter planning", 0.02),
        (f"{company} updates terms of service, industry response mixed", -0.03),
        (f"{company} announces new product line for upcoming fiscal year", 0.04),
        (f"Market analysts watch {company} closely amid sector volatility", 0.01),
        (f"{company} holds annual general meeting with shareholders", 0.00),
    ]

    today = datetime.datetime.now()
    results = []
    for i, (headline, base_score) in enumerate(demo_headlines):
        import random
        random.seed(i)
        score = round(base_score + random.uniform(-0.05, 0.05), 4)
        score = max(-1.0, min(1.0, score))
        pub_date = (today - datetime.timedelta(days=i % 7)).strftime('%Y-%m-%d')
        results.append({
            'headline': headline,
            'description': f"Full analysis and details about {company} in recent market activity.",
            'score': score,
            'sentiment': get_sentiment_label(score),
            'url': '#',
            'source': ['Reuters', 'Bloomberg', 'CNBC', 'Forbes', 'MarketWatch'][i % 5],
            'date': pub_date,
            'image': '',
            'is_demo': True,
        })

    return results


def compute_summary(articles: list[dict]) -> dict:
    """Compute sentiment summary statistics from articles list."""
    total = len(articles)
    positive = sum(1 for a in articles if a['sentiment'] == 'Positive')
    negative = sum(1 for a in articles if a['sentiment'] == 'Negative')
    neutral = sum(1 for a in articles if a['sentiment'] == 'Neutral')
    avg_score = round(sum(a['score'] for a in articles) / total, 4) if total > 0 else 0

    return {
        'total': total,
        'positive': positive,
        'negative': negative,
        'neutral': neutral,
        'avg_score': avg_score,
        'positive_pct': round(positive / total * 100, 1) if total > 0 else 0,
        'negative_pct': round(negative / total * 100, 1) if total > 0 else 0,
        'neutral_pct': round(neutral / total * 100, 1) if total > 0 else 0,
        'overall_sentiment': get_sentiment_label(avg_score),
    }


def get_trend_data(articles: list[dict]) -> dict:
    """Group articles by date for the sentiment trend line chart."""
    from collections import defaultdict
    daily = defaultdict(lambda: {'positive': 0, 'negative': 0, 'neutral': 0})
    for a in articles:
        date = a.get('date', 'Unknown')
        daily[date][a['sentiment'].lower()] += 1

    sorted_dates = sorted(daily.keys())
    return {
        'labels': sorted_dates,
        'positive': [daily[d]['positive'] for d in sorted_dates],
        'negative': [daily[d]['negative'] for d in sorted_dates],
        'neutral': [daily[d]['neutral'] for d in sorted_dates],
    }


# ─────────────────────────────────────────────────────────────────────────────
# Routes
# ─────────────────────────────────────────────────────────────────────────────

@app.route('/')
def home():
    return render_template('home.html')


@app.route('/analyze', methods=['GET', 'POST'])
def analyze():
    if request.method == 'POST':
        company = request.form.get('company', '').strip()
        days = int(request.form.get('days', 7))

        if not company:
            flash('Please enter a company name.', 'danger')
            return redirect(url_for('analyze'))

        articles = fetch_news(company, days)
        is_demo = not (NEWS_API_KEY and NEWS_API_KEY != 'your_newsapi_key_here')

        if not articles:
            flash(f'No news articles found for "{company}" in the last {days} day(s). Try a different company or date range.', 'warning')
            return redirect(url_for('analyze'))

        summary = compute_summary(articles)
        trend = get_trend_data(articles)

        return render_template(
            'analyze.html',
            company=company,
            days=days,
            articles=articles,
            summary=summary,
            trend=trend,
            is_demo=is_demo,
            has_results=True,
        )

    return render_template('analyze.html', has_results=False)


@app.route('/analyze/result')
def analyze_result():
    """Redirect legacy URL to analyze page."""
    return redirect(url_for('analyze'))


@app.route('/about')
def about():
    return render_template('about.html')


@app.route('/premium')
def premium():
    return render_template('premium.html')


@app.route('/contact', methods=['GET', 'POST'])
def contact():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip()
        message = request.form.get('message', '').strip()
        if name and email and message:
            flash(f"Thank you, {name}! Your message has been received. We'll get back to you at {email} shortly.", 'success')
        else:
            flash('Please fill in all fields.', 'danger')
        return redirect(url_for('contact'))
    return render_template('contact.html')


# ─────────────────────────────────────────────────────────────────────────────
# Export Routes
# ─────────────────────────────────────────────────────────────────────────────

@app.route('/export/csv', methods=['POST'])
def export_csv():
    """Export analysis results as a CSV file."""
    data = request.get_json()
    articles = data.get('articles', [])
    company = data.get('company', 'company')

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(['Headline', 'Sentiment Score', 'Sentiment', 'Source', 'Date', 'URL'])
    for a in articles:
        writer.writerow([
            a.get('headline', ''),
            a.get('score', ''),
            a.get('sentiment', ''),
            a.get('source', ''),
            a.get('date', ''),
            a.get('url', ''),
        ])

    output.seek(0)
    filename = f"{company.replace(' ', '_')}_sentiment_{datetime.datetime.now().strftime('%Y%m%d')}.csv"
    return send_file(
        io.BytesIO(output.getvalue().encode('utf-8')),
        mimetype='text/csv',
        as_attachment=True,
        download_name=filename,
    )


@app.route('/export/pdf', methods=['POST'])
def export_pdf():
    """Export analysis results as a PDF report."""
    try:
        from fpdf import FPDF

        data = request.get_json()
        articles = data.get('articles', [])
        company = data.get('company', 'Company')
        summary = data.get('summary', {})

        pdf = FPDF()
        pdf.add_page()
        pdf.set_auto_page_break(auto=True, margin=15)

        # Title
        pdf.set_font('Helvetica', 'B', 20)
        pdf.set_text_color(37, 99, 235)
        pdf.cell(0, 12, 'Stock Market Sentiment Analysis Report', ln=True, align='C')

        pdf.set_font('Helvetica', '', 12)
        pdf.set_text_color(100, 100, 100)
        pdf.cell(0, 8, f'Company: {company}', ln=True, align='C')
        pdf.cell(0, 8, f'Generated: {datetime.datetime.now().strftime("%B %d, %Y %H:%M")}', ln=True, align='C')
        pdf.ln(8)

        # Summary
        pdf.set_font('Helvetica', 'B', 14)
        pdf.set_text_color(30, 41, 59)
        pdf.cell(0, 10, 'Summary', ln=True)
        pdf.set_font('Helvetica', '', 11)
        pdf.set_text_color(60, 60, 60)
        pdf.cell(0, 7, f"Total Articles Analyzed: {summary.get('total', 0)}", ln=True)
        pdf.cell(0, 7, f"Positive: {summary.get('positive', 0)}  |  Negative: {summary.get('negative', 0)}  |  Neutral: {summary.get('neutral', 0)}", ln=True)
        pdf.cell(0, 7, f"Average Sentiment Score: {summary.get('avg_score', 0)}  |  Overall: {summary.get('overall_sentiment', 'N/A')}", ln=True)
        pdf.ln(6)

        # Table header
        pdf.set_font('Helvetica', 'B', 11)
        pdf.set_fill_color(37, 99, 235)
        pdf.set_text_color(255, 255, 255)
        pdf.cell(110, 9, 'Headline', border=1, fill=True)
        pdf.cell(25, 9, 'Score', border=1, fill=True, align='C')
        pdf.cell(30, 9, 'Sentiment', border=1, fill=True, align='C')
        pdf.cell(25, 9, 'Date', border=1, fill=True, align='C')
        pdf.ln()

        sentiment_colors = {
            'Positive': (220, 252, 231),
            'Negative': (254, 226, 226),
            'Neutral': (241, 245, 249),
        }

        pdf.set_font('Helvetica', '', 9)
        for i, article in enumerate(articles[:50]):
            sentiment = article.get('sentiment', 'Neutral')
            fill_color = sentiment_colors.get(sentiment, (241, 245, 249))
            pdf.set_fill_color(*fill_color)
            pdf.set_text_color(30, 41, 59)

            headline = article.get('headline', '')[:80]
            if len(article.get('headline', '')) > 80:
                headline += '...'

            pdf.cell(110, 8, headline, border=1, fill=True)
            pdf.cell(25, 8, str(article.get('score', '')), border=1, fill=True, align='C')

            if sentiment == 'Positive':
                pdf.set_text_color(22, 163, 74)
            elif sentiment == 'Negative':
                pdf.set_text_color(220, 38, 38)
            else:
                pdf.set_text_color(100, 116, 139)

            pdf.cell(30, 8, sentiment, border=1, fill=True, align='C')
            pdf.set_text_color(30, 41, 59)
            pdf.cell(25, 8, article.get('date', ''), border=1, fill=True, align='C')
            pdf.ln()

        # Footer note
        pdf.ln(5)
        pdf.set_font('Helvetica', 'I', 9)
        pdf.set_text_color(130, 130, 130)
        pdf.cell(0, 7, 'Generated by Stock Market Sentiment Analyzer | VADER NLP | B.Tech Minor Project', ln=True, align='C')

        pdf_bytes = pdf.output()
        filename = f"{company.replace(' ', '_')}_sentiment_{datetime.datetime.now().strftime('%Y%m%d')}.pdf"
        return send_file(
            io.BytesIO(bytes(pdf_bytes)),
            mimetype='application/pdf',
            as_attachment=True,
            download_name=filename,
        )

    except ImportError:
        return jsonify({'error': 'PDF export requires fpdf2. Run: pip install fpdf2'}), 500
    except Exception as e:
        return jsonify({'error': str(e)}), 500


# ─────────────────────────────────────────────────────────────────────────────
# API Endpoints (JSON)
# ─────────────────────────────────────────────────────────────────────────────

@app.route('/api/analyze', methods=['POST'])
def api_analyze():
    """JSON API endpoint for programmatic access."""
    body = request.get_json() or {}
    company = body.get('company', '').strip()
    days = int(body.get('days', 7))

    if not company:
        return jsonify({'error': 'Company name is required'}), 400

    articles = fetch_news(company, days)
    summary = compute_summary(articles)

    return jsonify({
        'company': company,
        'days': days,
        'summary': summary,
        'articles': articles,
    })


# ─────────────────────────────────────────────────────────────────────────────
# Error Handlers
# ─────────────────────────────────────────────────────────────────────────────

@app.errorhandler(404)
def not_found(e):
    return render_template('home.html'), 404


@app.errorhandler(500)
def server_error(e):
    return render_template('home.html'), 500


if __name__ == '__main__':
    port = int(os.getenv('PORT', 5000))
    debug = os.getenv('FLASK_DEBUG', 'True').lower() == 'true'
    app.run(host='0.0.0.0', port=port, debug=debug)
