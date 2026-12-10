"use client";

import { useActionState, useRef, useState, startTransition, type FormEvent } from "react";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { StepIndicator } from "@/components/ui/step-indicator";
import { INITIAL_FORM_STATE, type FieldErrors, type FormState } from "@/types/form";
import { EVENT_FIELD_STEP, EVENT_FORM_STEPS, EVENT_STEP_DESCRIPTIONS } from "../constants";
import type { EventFormValues } from "../types";
import { BasicsStep } from "./basics-step";
import { DetailsStep } from "./details-step";
import { ScheduleStep } from "./schedule-step";

const LAST_STEP = EVENT_FORM_STEPS.length - 1;

function firstErrorStep(fieldErrors: FieldErrors | undefined): number | null {
  const steps = Object.keys(fieldErrors ?? {}).map((field) => EVENT_FIELD_STEP[field] ?? 0);
  return steps.length > 0 ? Math.min(...steps) : null;
}

interface EventFormProps {
  /** Server action that saves the form: create or update. */
  action: (prevState: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** Pre-fills the form when editing an existing event. */
  defaults?: EventFormValues;
}

export function EventForm({ action, submitLabel, defaults }: EventFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, isPending] = useActionState(action, INITIAL_FORM_STATE);
  const [step, setStep] = useState(0);
  const [handledState, setHandledState] = useState(state);

  // When the server rejects the form, jump to the first step that has an error.
  if (state !== handledState) {
    setHandledState(state);
    const errorStep = firstErrorStep(state.fieldErrors);
    if (errorStep !== null) setStep(errorStep);
  }

  /** Runs the browser's built-in validation on one step; focuses the first invalid field. */
  function isStepValid(index: number): boolean {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement>(`[data-step="${index}"] :is(input, select, textarea)`);
    for (const field of fields ?? []) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  }

  function goToNextStep() {
    if (isStepValid(step)) setStep((current) => Math.min(current + 1, LAST_STEP));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step < LAST_STEP) {
      goToNextStep();
      return;
    }
    for (let index = 0; index <= LAST_STEP; index++) {
      if (!isStepValid(index)) {
        setStep(index);
        return;
      }
    }
    // Submitting through a transition (instead of the form's action prop) keeps the typed values in place.
    startTransition(() => formAction(new FormData(event.currentTarget)));
  }

  const errors = state.fieldErrors;
  const stepClass = (index: number) => (index === step ? "block animate-fade-in" : "hidden");

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-5 sm:px-8">
        <StepIndicator steps={EVENT_FORM_STEPS} currentStep={step} />
      </div>

      <div className="space-y-6 px-5 py-6 sm:px-8">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">{EVENT_FORM_STEPS[step]}</h2>
          <p className="text-sm text-slate-500">{EVENT_STEP_DESCRIPTIONS[step]}</p>
        </div>
        <Alert message={state.message} />

        <div data-step={0} className={stepClass(0)}>
          <BasicsStep errors={errors} defaults={defaults} />
        </div>
        <div data-step={1} className={stepClass(1)}>
          <ScheduleStep errors={errors} defaults={defaults} />
        </div>
        <div data-step={2} className={stepClass(2)}>
          <DetailsStep errors={errors} defaults={defaults} />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-8">
        <Button type="button" variant="secondary" onClick={() => setStep((current) => current - 1)} disabled={step === 0 || isPending} leftIcon={<ArrowLeft className="size-4" />}>
          Back
        </Button>
        <span className="text-xs text-slate-500">
          Step {step + 1} of {EVENT_FORM_STEPS.length}
        </span>
        {step < LAST_STEP ? (
          <Button type="button" onClick={goToNextStep} rightIcon={<ArrowRight className="size-4" />}>
            Next
          </Button>
        ) : (
          <Button type="submit" isLoading={isPending} leftIcon={<Check className="size-4" />}>
            {submitLabel}
          </Button>
        )}
      </div>
    </form>
  );
}
