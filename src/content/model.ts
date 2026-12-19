export type Format = 'Predict'|'Complexity'|'Concept'|'Implement'
export type Level = 'Beginner'|'Intermediate'
export interface Question {
  id:string
  type:Format
  difficulty:Level
  prompt:string
  options:string[]
  answer:string
  rationale:string
  hints:[string,string]
}
export interface Lesson {
  slug:string
  title:string
  track:string
  difficulty:Level
  minutes:number
  prerequisites:string[]
  outcome:string
  intuition:string
  steps:string[]
  complexity:string
  pitfalls:string
  code:string
  language:'Java'|'Python'|'SQL'
  lab:string
  format:string
  presets:string[]
  example:string
  expected:string
  questions:Question[]
  source:string
  java?:[string,string]
  reel?:string
  pdf?:string
}
