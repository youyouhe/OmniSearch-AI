# OmniSearch AI 🔍

OmniSearch AI is an intelligent web-based agent designed to bridge the gap between natural language and complex Windows file management operations. 

Powered by advanced LLMs (**Google Gemini, DeepSeek, OpenRouter**), it interprets user intent to generate precise **Everything Search CLI (`es.exe`)** queries and **PowerShell** automation scripts.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/React-18-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6)

## ✨ Features

- **🤖 Multi-LLM Support**: 
  - Switch seamlessly between **Google Gemini**, **DeepSeek**, and **OpenRouter**.
  - Configurable API keys and custom model names via the Settings UI.
- **💬 Natural Language to CLI**: 
  - Converts queries like *"Find all large video files created yesterday"* into optimized `es.exe` commands.
  - Handles complex actions (Delete, Move) by piping search results to PowerShell safely.
- **📊 Interactive Visualization**:
  - **File List View**: A traditional file manager table layout to inspect simulated results.
  - **Chart View**: Visual analysis of file sizes and distributions.
- **🌍 Internationalization (i18n)**: 
  - Full support for **English** and **Chinese (Simplified)** interfaces.
  - The agent responds in the selected language while keeping code blocks accurate.
- **🎨 Modern UI/UX**:
  - Fully responsive design built with **Tailwind CSS**.
  - Built-in **Light** and **Dark** themes.
  - Terminal-style command previews with one-click copy.

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- API Key for at least one provider (Gemini, DeepSeek, or OpenRouter)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/omnisearch-ai.git
   cd omnisearch-ai
