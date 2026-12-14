import React from 'react';
import { Film, Sparkles, ExternalLink } from 'lucide-react';
import moviesCatalog from '../data/moviesCatalog.json';

/**
 * FormattedMessage parses raw Markdown from CineBot (including tables, bold text,
 * bullet lists, numbered lists) into beautiful, human-readable UI elements.
 * Also adds interactive "View Movie" buttons for detected movie titles.
 */
export const FormattedMessage = ({ text, onSelectMovie }) => {
  if (!text) return null;

  // Find movie in catalog by title if possible
  const findMovie = (titleCandidate) => {
    if (!titleCandidate) return null;
    const clean = titleCandidate.replace(/[*_#"'`]/g, '').trim().toLowerCase();
    if (clean.length < 2) return null;
    return moviesCatalog.find(
      (m) =>
        m.title.toLowerCase() === clean ||
        clean.includes(m.title.toLowerCase()) ||
        m.title.toLowerCase().includes(clean)
    );
  };

  // Helper to render inline markdown: **bold**, `code`, etc.
  const renderInline = (str) => {
    if (!str) return null;

    // Split by markdown bold (**text**)
    const parts = str.split(/(\*\*[^*]+\*\*|__[^_]+__)/g);

    return parts.map((part, index) => {
      if ((part.startsWith('**') && part.endsWith('**')) || (part.startsWith('__') && part.endsWith('__'))) {
        const inner = part.slice(2, -2).trim();
        const matchedMovie = findMovie(inner);

        return (
          <span key={index} className="inline-flex items-center gap-1 font-bold text-white">
            <span className="text-cyan-300 font-semibold">{inner}</span>
            {matchedMovie && onSelectMovie && (
              <button
                type="button"
                onClick={() => onSelectMovie(matchedMovie)}
                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-purple-600/30 hover:bg-purple-600 text-purple-200 hover:text-white border border-purple-500/40 transition-all cursor-pointer shadow-sm ml-1"
                title={`Open details for ${matchedMovie.title}`}
              >
                <Film className="w-2.5 h-2.5" />
                <span>View</span>
              </button>
            )}
          </span>
        );
      }
      return part;
    });
  };

  // Parse lines into blocks (paragraphs, tables, lists)
  const lines = text.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Check if line is part of a markdown table (starts and ends with |)
    if (line.startsWith('|') && line.endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }

      if (tableLines.length >= 2) {
        // Parse header row
        const headerRow = tableLines[0]
          .replace(/^\||\|$/g, '')
          .split('|')
          .map((c) => c.trim());

        // Parse data rows (filtering out separator rows like |---|---|)
        const isSep = (s) => /^\|?(\s*:?-+:?\s*\|?)+$/.test(s);
        const dataRows = tableLines
          .slice(1)
          .filter((row) => !isSep(row))
          .map((row) =>
            row
              .replace(/^\||\|$/g, '')
              .split('|')
              .map((c) => c.trim())
          );

        blocks.push({
          type: 'table',
          headers: headerRow,
          rows: dataRows,
        });
        continue;
      }
    }

    // Numbered lists (e.g. "1. ")
    const numMatch = line.match(/^(\d+)\.\s+(.*)/);
    if (numMatch) {
      blocks.push({
        type: 'numbered',
        number: numMatch[1],
        content: numMatch[2],
      });
      i++;
      continue;
    }

    // Bullet lists (e.g. "- ", "* ")
    const bulletMatch = line.match(/^[-*]\s+(.*)/);
    if (bulletMatch) {
      blocks.push({
        type: 'bullet',
        content: bulletMatch[1],
      });
      i++;
      continue;
    }

    // Headings (e.g. "### Heading")
    const headingMatch = line.match(/^(#{1,4})\s+(.*)/);
    if (headingMatch) {
      blocks.push({
        type: 'heading',
        level: headingMatch[1].length,
        content: headingMatch[2],
      });
      i++;
      continue;
    }

    // Standard text line
    if (line) {
      blocks.push({
        type: 'paragraph',
        content: rawLine,
      });
    }

    i++;
  }

  return (
    <div className="space-y-3 text-sm leading-relaxed text-slate-200">
      {blocks.map((block, idx) => {
        if (block.type === 'table') {
          return (
            <div
              key={idx}
              className="my-3 overflow-x-auto rounded-xl border border-white/15 bg-black/50 shadow-lg"
            >
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-white/[0.06] text-cyan-300 font-bold uppercase tracking-wider">
                    {block.headers.map((h, hIdx) => (
                      <th key={hIdx} className="px-3.5 py-2.5 whitespace-nowrap">
                        {renderInline(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {block.rows.map((row, rIdx) => (
                    <tr
                      key={rIdx}
                      className="hover:bg-white/[0.03] transition-colors odd:bg-white/[0.01]"
                    >
                      {row.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3.5 py-2.5 text-slate-300 align-top">
                          {renderInline(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        if (block.type === 'heading') {
          return (
            <h4
              key={idx}
              className="font-display font-bold text-white text-base mt-2 mb-1 flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{renderInline(block.content)}</span>
            </h4>
          );
        }

        if (block.type === 'numbered') {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1.5 pl-1">
              <span className="w-5 h-5 rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                {block.number}
              </span>
              <div className="flex-1 text-slate-200">{renderInline(block.content)}</div>
            </div>
          );
        }

        if (block.type === 'bullet') {
          return (
            <div key={idx} className="flex items-start gap-2.5 my-1 pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-2" />
              <div className="flex-1 text-slate-200">{renderInline(block.content)}</div>
            </div>
          );
        }

        return (
          <p key={idx} className="text-slate-200">
            {renderInline(block.content)}
          </p>
        );
      })}
    </div>
  );
};
