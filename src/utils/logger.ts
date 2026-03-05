import chalk from "chalk";

const timestamp = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

export const log = {
  info: (msg: string) =>
    console.log(chalk.gray(`[${timestamp()}]`) + chalk.cyan(` ℹ ${msg}`)),

  debug: (msg: string) =>
    console.log(chalk.gray(`[${timestamp()}]`) + chalk.gray(` 🔧 ${msg}`)),

  error: (msg: string) =>
    console.error(chalk.gray(`[${timestamp()}]`) + chalk.red(` ✖ ${msg}`)),

  user: (msg: string) =>
    console.log(
      chalk.gray(`[${timestamp()}]`) + chalk.green(` 👤 You: `) + msg
    ),

  jarvis: (msg: string) =>
    console.log(
      chalk.gray(`[${timestamp()}]`) +
        chalk.blueBright(` 🤖 JARVIS: `) +
        chalk.white(msg)
    ),

  banner: () => {
    console.log(
      chalk.blueBright(`
       ██╗ █████╗ ██████╗ ██╗   ██╗██╗███████╗
       ██║██╔══██╗██╔══██╗██║   ██║██║██╔════╝
       ██║███████║██████╔╝██║   ██║██║███████╗
  ██   ██║██╔══██║██╔══██╗╚██╗ ██╔╝██║╚════██║
  ╚█████╔╝██║  ██║██║  ██║ ╚████╔╝ ██║███████║
   ╚════╝ ╚═╝  ╚═╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚══════╝
  `)
    );
    console.log(
      chalk.gray("  Just A Rather Very Intelligent System\n")
    );
  },
};
