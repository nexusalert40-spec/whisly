import { Link } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/lib/i18n";

export function PrivacyFAQ() {
  const { t } = useI18n();
  const questions = [
    { id: "draft", question: t("faqDraftQ"), answer: t("faqDraftA") },
    { id: "delete", question: t("faqDeleteQ"), answer: t("faqDeleteA") },
    { id: "audience", question: t("faqAudienceQ"), answer: t("faqAudienceA") },
  ];
  return (
    <section className="border-y border-border bg-card" aria-labelledby="privacy-faq-title">
      <div className="mx-auto max-w-3xl px-5 py-16">
        <Lock className="size-6 text-primary" aria-hidden="true" />
        <h2 id="privacy-faq-title" className="mt-3 text-3xl font-light sm:text-4xl">{t("faqTitle")}</h2>
        <p className="mt-3 text-muted-foreground">{t("faqIntro")}</p>
        <Accordion type="single" collapsible defaultValue="draft" className="mt-7">
          {questions.map(({ id, question, answer }) => (
            <AccordionItem key={id} value={id}>
              <AccordionTrigger className="gap-4 text-start text-base"><span>{question}</span></AccordionTrigger>
              <AccordionContent className="text-start leading-relaxed text-muted-foreground">{answer}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
        <Button asChild variant="link" className="mt-5 h-auto whitespace-normal p-0 text-start">
          <Link to="/legal" hash="privacy">{t("faqPolicy")}</Link>
        </Button>
      </div>
    </section>
  );
}