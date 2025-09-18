#!/usr/bin/env node

import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import fetch from 'node-fetch';
import { JSDOM } from 'jsdom';
import { GoogleGenerativeAI } from '@google/generative-ai';

async function main() {
  const argv = await yargs(hideBin(process.argv))
    .scriptName("summarize-url")
    .usage('$0 <url>', 'Summarize the content of a URL')
    .positional('url', {
        describe: 'The URL to summarize',
        type: 'string',
    })
    .demandCommand(1, 'Please provide a URL to summarize.')
    .help()
    .argv;

  const url = argv.url as string;

  try {
    // 1. Fetch URL content
    console.log(`Fetching content from ${url}...`);
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const html = await response.text();

    // 2. Extract text using jsdom
    console.log('Extracting text content...');
    const dom = new JSDOM(html);
    // Remove script and style elements to clean up the text
    dom.window.document.querySelectorAll('script, style').forEach(el => el.remove());
    const textContent = dom.window.document.body.textContent || "";
    const cleanText = textContent.replace(/\s\s+/g, ' ').trim();


    if (!cleanText) {
        throw new Error('Could not extract text content from the URL.');
    }

    // 3. Summarize using Gemini API
    console.log('Summarizing with Gemini API...');
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable not set.');
    }
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-pro" });

    const prompt = `以下の文章を5行の日本語で簡潔に要約してください。\n\n${cleanText}`;

    const result = await model.generateContent(prompt);
    const summary = result.response.text();

    // 4. Output summary
    console.log('\n--- Summary ---');
    console.log(summary);
    console.log('--- End Summary ---\n');

  } catch (error) {
    if (error instanceof Error) {
      console.error('An error occurred:', error.message);
    } else {
      console.error('An unknown error occurred:', error);
    }
    process.exit(1);
  }
}

main();
