import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'

export function FAQ({ questions }: { questions: { question: string; answer: string }[] }) {
  return <section className="mt-12 rounded-3xl border bg-white p-6 dark:bg-zinc-900"><h2 className="text-2xl font-black">Frequently asked questions</h2><Accordion type="single" collapsible className="mt-4">{questions.map((item) => <AccordionItem key={item.question} value={item.question}><AccordionTrigger>{item.question}</AccordionTrigger><AccordionContent>{item.answer}</AccordionContent></AccordionItem>)}</Accordion></section>
}
