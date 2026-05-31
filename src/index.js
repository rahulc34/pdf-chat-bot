import dotenv from "dotenv";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

dotenv.config();

const { default: ragService } = await import("./chat/ragService.js");

const BOLD = "\x1b[1m";
const CYAN = "\x1b[36m";
const GREEN = "\x1b[32m";
const GRAY = "\x1b[90m";
const RESET = "\x1b[0m";

async function main() {
  const rl = readline.createInterface({ input, output });

  console.log(`${BOLD}${CYAN}PDF ChatBot${RESET}`);
  console.log(`${GRAY}Ask questions about your ingested PDF. Type "exit" to quit.${RESET}\n`);

  try {
    while (true) {
      const question = await rl.question(`${BOLD}You:${RESET} `);
      const trimmed = question.trim();

      if (!trimmed) continue;

      if (["exit", "quit"].includes(trimmed.toLowerCase())) {
        console.log("\nGoodbye!\n");
        break;
      }

      if (trimmed.toLowerCase() === "clear") {
        ragService.resetHistory();
        console.log(`${GRAY}Conversation cleared.${RESET}\n`);
        continue;
      }

      process.stdout.write(`${GRAY}Searching document...${RESET}\r`);

      try {
        const { answer, sources } = await ragService.ask(trimmed);

        process.stdout.write("\x1b[2K");
        console.log(`\n${GREEN}${BOLD}Assistant:${RESET} ${answer}\n`);

        if (sources.length) {
          console.log(`${GRAY}Sources:${RESET}`);
          for (const source of sources) {
            console.log(
              `${GRAY}  - Page ${source.pageNumber} (${source.fileName}) [${source.score.toFixed(3)}]${RESET}`,
            );
          }
          console.log();
        }
      } catch (error) {
        process.stdout.write("\x1b[2K");
        console.error(`\nError: ${error.message}\n`);
      }
    }
  } finally {
    rl.close();
  }
}

main();
