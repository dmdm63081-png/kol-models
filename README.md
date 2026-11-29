<div align="center" dir="rtl">

<img src="docs/assets/kol-icon.png" width="112" alt="KOL" />

# KOL · קול

**מדברים עברית, והטקסט מוקלד. בכל אפליקציה.**

מבית **ion**

[אתר](https://kol.ion.co.il) · [הורדת האפליקציה](https://github.com/dmdm63081-png/kol-models/releases/tag/app-v1.0.2) · [המודלים](#המודלים)

</div>

---

<div align="center" dir="rtl">

## מה זה KOL

KOL היא אפליקציית הכתבה קולית בעברית למחשב.<br/>
לוחצים על קיצור מקשים, מדברים, והטקסט מופיע איפה שהסמן נמצא: מייל, וואטסאפ, וורד, כל דבר.<br/>
התמלול נעשה **כולו על המחשב שלכם**. שום הקלטה לא נשלחת לשום מקום.

<span dir="ltr">macOS · Windows · Linux · Android</span>

</div>

---

<div align="center" dir="rtl">

## המודלים

כל המודלים כאן תומכים בעברית ורצים מקומית. KOL מוריד אותם מהמאגר הזה, ואם הוא לא זמין, ישירות מ-Hugging Face.<br/>
כל קובץ נבדק מול טביעת אצבע (sha256) לפני שהוא נטען.

| | מודל | מבית | גודל | עברית | מהירות | למי זה מתאים |
|:-:|:--|:-:|:-:|:-:|:-:|:--|
| ⭐ | **ivrit.ai Whisper Large v3 Turbo** | ivrit.ai | 1.6GB | מצוינת | מהיר | **המודל הראשי.** המודל הרשמי של ivrit.ai (2025.05.13, זהה ל-ct2), בדיוק מלא |
| 🎯 | **ivrit.ai Whisper Large v3** | ivrit.ai | 1.6GB | מצוינת+ | איטי | הכי מדויק והכי כבד. למחשבים חזקים |
| | **OpenAI Whisper Large v3 Turbo** | OpenAI | 886MB | בינונית | מהיר | המודל המקורי, בלי אימון לעברית |
| | **OpenAI Whisper Large v3** | OpenAI | 1.7GB | בינונית | איטי | המקורי והמלא. בעיקר להשוואה |
| 🧪 | **Nemotron 3.5 Streaming** | NVIDIA | 751MB | ניסיונית | מהיר מאוד | מתמלל תוך כדי דיבור. בלי סימני פיסוק, עם יותר טעויות |

**איך לבחור?** אם אין לכם סיבה מיוחדת, ivrit.ai Turbo.<br/>
מחשב חזק ורוצים כל אחוז דיוק: ivrit.ai Large v3.<br/>
המודלים של OpenAI עובדים, אבל טועים בעברית הרבה יותר. Nemotron הוא ניסוי מעניין, עוד לא לשימוש יומיומי.

</div>

---

<div align="center" dir="rtl">

## מאיפה המודלים

הקבצים כאן הם עותקים של מודלים פתוחים. הזכויות שמורות ליוצרים שלהם, וכל אחד מופץ לפי הרישיון שלו.

| קובץ | מקור | המרה ל-GGUF | רישיון |
|:--|:--|:--|:-:|
| `kol-ivrit-whisper-large-v3-turbo-F16.gguf` (ברירת המחדל) | [ivrit-ai/whisper-large-v3-turbo](https://huggingface.co/ivrit-ai/whisper-large-v3-turbo), גרסה 2025.05.13 (אותו מודל כמו [ה-ct2](https://huggingface.co/ivrit-ai/whisper-large-v3-turbo-ct2)) | KOL, עם transcribe.cpp v0.5.0 | Apache 2.0 |
| `kol-ivrit-whisper-large-v3-turbo-Q8_0.gguf` | אותו מודל, גרסה קלה יותר | KOL | Apache 2.0 |
| `ivrit-whisper-large-v3-turbo-Q8_0.gguf` (גרסה קודמת) | [ivrit-ai/whisper-large-v3-turbo](https://huggingface.co/ivrit-ai/whisper-large-v3-turbo) | [vladkens](https://huggingface.co/vladkens/ivrit-whisper-large-v3-turbo-gguf) | Apache 2.0 |
| `ivrit-whisper-large-v3-Q8_0.gguf` | [ivrit-ai/whisper-large-v3](https://huggingface.co/ivrit-ai/whisper-large-v3) | KOL, עם [transcribe.cpp](https://github.com/handy-computer/transcribe.cpp) v0.5.0 | Apache 2.0 |
| `whisper-large-v3-turbo-Q8_0.gguf` | [openai/whisper-large-v3-turbo](https://huggingface.co/openai/whisper-large-v3-turbo) | [handy-computer](https://huggingface.co/handy-computer/whisper-large-v3-turbo-gguf) | MIT |
| `whisper-large-v3-Q8_0.gguf` | [openai/whisper-large-v3](https://huggingface.co/openai/whisper-large-v3) | [handy-computer](https://huggingface.co/handy-computer/whisper-large-v3-gguf) | MIT |
| `nemotron-3.5-asr-streaming-0.6b-Q8_0.gguf` | [nvidia/nemotron-3.5-asr-streaming-0.6b](https://huggingface.co/nvidia/nemotron-3.5-asr-streaming-0.6b) | [handy-computer](https://huggingface.co/handy-computer/nemotron-3.5-asr-streaming-0.6b-gguf) | OpenMDW 1.1 |

טקסט הרישיונות והודעות המקור המלאים בתיקייה [`licenses`](licenses).<br/>
פרטי ההמרה של ivrit.ai Large v3 בקובץ [`licenses/ivrit-whisper-large-v3-gguf-NOTICE.txt`](licenses/ivrit-whisper-large-v3-gguf-NOTICE.txt).

</div>

---

<div align="center" dir="rtl">

## תודות

תודה ל-[ivrit.ai](https://www.ivrit.ai) על המודלים העבריים, ל-OpenAI ול-NVIDIA על המודלים הפתוחים,<br/>
ול-[transcribe.cpp](https://github.com/handy-computer/transcribe.cpp) ו-[ggml](https://github.com/ggml-org/ggml) שמריצים אותם.

<br/>

**KOL** · מבית **ion**

</div>
