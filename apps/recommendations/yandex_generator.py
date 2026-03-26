import os
import json
import requests
import re
from dotenv import load_dotenv

load_dotenv()

API_KEY   = os.getenv('YANDEX_API_KEY')
FOLDER_ID = os.getenv('YANDEX_FOLDER_ID')

DIFFICULTY_MAP = {
    'REPEAT': 'очень лёгкая, для повторения базы',
    'NEW':    'средняя, стандартный школьный уровень',
    'HARD':   'сложная, нестандартное решение',
    'REVIEW': 'средняя, акцент на понимании',
}


def clean_latex(text):
    """Убираем LaTeX формулы — заменяем на обычный текст"""
    if not text:
        return text

    def replace_frac(match):
        content = match.group(1)
        frac = re.sub(r'\\frac\{([^}]+)\}\{([^}]+)\}', r'\1/\2', content)
        frac = re.sub(r'\\[a-zA-Z]+', '', frac)
        frac = re.sub(r'[{}]', '', frac)
        return frac.strip()

    result = re.sub(r'\$([^$]+)\$', replace_frac, text)
    return result


def generate_task(topic_title, subject_name, rec_type, grade=7, exclude=None):
    difficulty = DIFFICULTY_MAP.get(rec_type, 'средняя')

    exclude_text = ''
    if exclude:
        exclude_text = '\n\nУже были такие вопросы — придумай ДРУГОЙ:\n' + '\n'.join(f'- {q}' for q in exclude)

    prompt = f"""Ты учитель для школьника {grade}-го класса.
Создай одно задание с 4 вариантами ответа.

Предмет: {subject_name}
Тема: {topic_title}
Сложность: {difficulty}{exclude_text}

ВАЖНО: НЕ используй LaTeX формулы ($, \\frac и т.д.). Пиши дроби как 3/8, уравнения обычным текстом.

Ответь ТОЛЬКО валидным JSON без лишнего текста, без markdown:
{{
  "question": "текст вопроса",
  "options": {{"a": "вариант А", "b": "вариант Б", "c": "вариант В", "d": "вариант Г"}},
  "correct_index": "a",
  "explanation": "краткое объяснение",
  "hint": "подсказка"
}}"""

    response = requests.post(
        'https://llm.api.cloud.yandex.net/foundationModels/v1/completion',
        headers={
            'Authorization': f'Api-Key {API_KEY}',
            'Content-Type': 'application/json',
        },
        json={
            'modelUri': f'gpt://{FOLDER_ID}/yandexgpt-lite',
            'completionOptions': {
                'stream': False,
                'temperature': 0.6,
                'maxTokens': 500,
            },
            'messages': [
                {'role': 'user', 'text': prompt}
            ],
        },
        timeout=30,
    )

    response.raise_for_status()
    text = response.json()['result']['alternatives'][0]['message']['text']
    text = text.replace('```json', '').replace('```', '').strip()

    data = json.loads(text)

    # Очищаем LaTeX на случай если модель всё равно его использовала
    data['question']    = clean_latex(data.get('question', ''))
    data['explanation'] = clean_latex(data.get('explanation', ''))
    data['hint']        = clean_latex(data.get('hint', ''))
    if 'options' in data:
        data['options'] = {k: clean_latex(v) for k, v in data['options'].items()}

    return data