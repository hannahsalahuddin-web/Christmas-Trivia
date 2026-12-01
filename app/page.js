import Game from "./Game";
import { publicQuestions } from "../lib/questions";

export default function Home() {
  return <Game questions={publicQuestions()} />;
}
