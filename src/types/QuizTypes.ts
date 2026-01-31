export type Option = {
  optionText: string;
  isCorrect: boolean;
  _id: string;
};

export type SelectedQA = { question: string; selectedOption: string; isCorrect: boolean};