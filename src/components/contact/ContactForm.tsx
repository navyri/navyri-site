"use client";

import { FormEvent, useState } from "react";
import DeadlineCalendar from "./DeadlineCalendar";
import {
    budgetRangeValues,
    commissionTypeValues,
    deadlineOptionValues,
    replyMethodValues,
    type ReplyMethod,
} from "@/i18n/options";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { localizePath } from "@/i18n/config";
import { useLocale } from "@/i18n/useLocale";

type FormStatus = "idle" | "sending" | "success" | "error";

type FieldName =
    | "name"
    | "replyMethod"
    | "contactDetail"
    | "commissionType"
    | "otherCommissionType"
    | "budgetRange"
    | "customBudget"
    | "deadline"
    | "specificDeadline"
    | "details"
    | "termsAccepted";

type ValidationError = {
    field: FieldName;
    message: string;
};

type ContactFormCopy = Dictionary["contactForm"];

function getContactFieldLabel(replyMethod: string, copy: ContactFormCopy) {
    if (replyMethod) {
        const label =
            copy.contactFieldLabels[replyMethod as ReplyMethod] ?? undefined;

        if (label) {
            return label;
        }
    }

    return copy.fields.contactDetailDefault;
}

function getContactPlaceholder(replyMethod: string, copy: ContactFormCopy) {
    if (replyMethod) {
        const placeholder =
            copy.contactPlaceholders[replyMethod as ReplyMethod] ?? undefined;

        if (placeholder) {
            return placeholder;
        }
    }

    return copy.placeholders.contactDetailFallback;
}

function getValue(formData: FormData, key: string) {
    const value = formData.get(key);

    return typeof value === "string" ? value.trim() : "";
}

function getFormError(
    formData: FormData,
    copy: ContactFormCopy,
): ValidationError | null {
    const name = getValue(formData, "name");
    const replyMethod = getValue(formData, "replyMethod");
    const contactDetail = getValue(formData, "contactDetail");
    const commissionType = getValue(formData, "commissionType");
    const otherCommissionType = getValue(formData, "otherCommissionType");
    const budgetRange = getValue(formData, "budgetRange");
    const customBudget = getValue(formData, "customBudget");
    const deadline = getValue(formData, "deadline");
    const specificDeadline = getValue(formData, "specificDeadline");
    const details = getValue(formData, "details");
    const termsAccepted = formData.get("termsAccepted") === "on";

    if (!name) {
        return {
            field: "name",
            message: copy.messages.name,
        };
    }

    if (!replyMethod) {
        return {
            field: "replyMethod",
            message: copy.messages.replyMethod,
        };
    }

    if (!contactDetail) {
        return {
            field: "contactDetail",
            message: copy.messages.contactDetail,
        };
    }

    if (
        replyMethod === "Email" &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactDetail)
    ) {
        return {
            field: "contactDetail",
            message: copy.messages.email,
        };
    }

    if (!commissionType) {
        return {
            field: "commissionType",
            message: copy.messages.commissionType,
        };
    }

    if (commissionType === "Other" && !otherCommissionType) {
        return {
            field: "otherCommissionType",
            message: copy.messages.otherCommissionType,
        };
    }

    if (!budgetRange) {
        return {
            field: "budgetRange",
            message: copy.messages.budgetRange,
        };
    }

    if (budgetRange === "Custom budget" && !customBudget) {
        return {
            field: "customBudget",
            message: copy.messages.customBudget,
        };
    }

    if (!deadline) {
        return {
            field: "deadline",
            message: copy.messages.deadline,
        };
    }

    if (deadline === "I have a specific date" && !specificDeadline) {
        return {
            field: "specificDeadline",
            message: copy.messages.specificDeadlineEmpty,
        };
    }

    if (deadline === "I have a specific date") {
        const [year, month, day] = specificDeadline.split("-").map(Number);
        const selectedDate = new Date(year, month - 1, day);
        const currentDate = new Date();
        const today = new Date(
            currentDate.getFullYear(),
            currentDate.getMonth(),
            currentDate.getDate(),
        );

        if (selectedDate < today) {
            return {
                field: "specificDeadline",
                message: copy.messages.specificDeadlinePast,
            };
        }
    }

    if (!details) {
        return {
            field: "details",
            message: copy.messages.details,
        };
    }

    if (!termsAccepted) {
        return {
            field: "termsAccepted",
            message: copy.messages.terms,
        };
    }

    return null;
}

function scrollToField(fieldName: FieldName) {
    const field = document.querySelector<HTMLElement>(
        `[data-contact-field="${fieldName}"]`,
    );

    if (!field) {
        return;
    }

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
    ).matches;

    field.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "center",
    });

    const control = field.querySelector<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | HTMLButtonElement
    >("input, select, textarea, button");

    requestAnimationFrame(() => {
        control?.focus();
    });
}

export default function ContactForm() {
    const locale = useLocale();
    const t = getDictionary(locale).contactForm;

    const [commissionType, setCommissionType] = useState("");
    const [replyMethod, setReplyMethod] = useState("");
    const [budgetRange, setBudgetRange] = useState("");
    const [deadline, setDeadline] = useState("");
    const [specificDeadline, setSpecificDeadline] = useState("");
    const [termsAccepted, setTermsAccepted] = useState(false);
    const [validationError, setValidationError] =
        useState<ValidationError | null>(null);
    const [status, setStatus] = useState<FormStatus>("idle");
    const [message, setMessage] = useState("");

    const contactFieldLabel = getContactFieldLabel(replyMethod, t);
    const contactPlaceholder = getContactPlaceholder(replyMethod, t);

    function clearFieldError(field: FieldName) {
        setValidationError((currentError) =>
            currentError?.field === field ? null : currentError,
        );
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);
        const error = getFormError(formData, t);

        if (error) {
            setStatus("idle");
            setMessage("");
            setValidationError(error);
            scrollToField(error.field);
            return;
        }

        setValidationError(null);
        setStatus("sending");
        setMessage("");

        const payload = Object.fromEntries(formData.entries());

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message ?? t.messages.sendFailure);
            }

            form.reset();
            setCommissionType("");
            setReplyMethod("");
            setBudgetRange("");
            setDeadline("");
            setSpecificDeadline("");
            setTermsAccepted(false);
            setStatus("success");
            setMessage(t.messages.success);
        } catch (error) {
            setStatus("error");
            setMessage(
                error instanceof Error
                    ? error.message
                    : t.messages.failureFallback,
            );
        }
    }

    const errorMessage = validationError?.message;

    return (
        <form className="contact-form" noValidate onSubmit={handleSubmit}>
            {errorMessage && (
                <div className="contact-form__validation" role="alert">
                    <span aria-hidden="true">!</span>
                    <div>
                        <strong>{t.validationTitle}</strong>
                        <p>{errorMessage}</p>
                    </div>
                </div>
            )}

            <div className="contact-form__grid">
                <label
                    className={`contact-field ${validationError?.field === "name"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="name"
                >
                    <span>
                        {t.fields.name} <em>*</em>
                    </span>
                    <input
                        autoComplete="name"
                        name="name"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "name"}
                        placeholder={t.placeholders.name}
                        type="text"
                        onInput={() => clearFieldError("name")}
                    />
                </label>

                <label
                    className={`contact-field ${validationError?.field === "replyMethod"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="replyMethod"
                >
                    <span>
                        {t.fields.replyMethod} <em>*</em>
                    </span>
                    <select
                        name="replyMethod"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "replyMethod"}
                        value={replyMethod}
                        onChange={(event) => {
                            setReplyMethod(event.target.value);
                            clearFieldError("replyMethod");
                        }}
                    >
                        <option value="">
                            {t.placeholders.selectPlatform}
                        </option>
                        {replyMethodValues.map((method) => (
                            <option key={method} value={method}>
                                {t.replyMethods[method]}
                            </option>
                        ))}
                    </select>
                </label>

                <label
                    className={`contact-field contact-field--wide ${validationError?.field === "contactDetail"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="contactDetail"
                >
                    <span>
                        {contactFieldLabel} <em>*</em>
                    </span>
                    <input
                        key={replyMethod}
                        name="contactDetail"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "contactDetail"}
                        placeholder={contactPlaceholder}
                        type={replyMethod === "Email" ? "email" : "text"}
                        onInput={() => clearFieldError("contactDetail")}
                    />
                    <small>{t.placeholders.contactDetailHelp}</small>
                </label>

                <label
                    className={`contact-field ${validationError?.field === "commissionType"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="commissionType"
                >
                    <span>
                        {t.fields.commissionType} <em>*</em>
                    </span>
                    <select
                        name="commissionType"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "commissionType"}
                        value={commissionType}
                        onChange={(event) => {
                            setCommissionType(event.target.value);
                            clearFieldError("commissionType");
                        }}
                    >
                        <option value="">
                            {t.placeholders.selectCommissionType}
                        </option>
                        {commissionTypeValues.map((type) => (
                            <option key={type} value={type}>
                                {t.commissionTypes[type]}
                            </option>
                        ))}
                    </select>
                </label>

                {commissionType === "Other" && (
                    <label
                        className={`contact-field ${validationError?.field === "otherCommissionType"
                            ? "contact-field--invalid"
                            : ""
                            }`}
                        data-contact-field="otherCommissionType"
                    >
                        <span>
                            {t.fields.otherCommissionType} <em>*</em>
                        </span>
                        <input
                            name="otherCommissionType"
                            required
                            aria-required="true"
                            aria-invalid={validationError?.field === "otherCommissionType"}
                            placeholder={t.placeholders.otherCommissionType}
                            type="text"
                            onInput={() => clearFieldError("otherCommissionType")}
                        />
                    </label>
                )}

                <label
                    className={`contact-field ${validationError?.field === "budgetRange"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="budgetRange"
                >
                    <span>
                        {t.fields.budgetRange} <em>*</em>
                    </span>
                    <select
                        name="budgetRange"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "budgetRange"}
                        value={budgetRange}
                        onChange={(event) => {
                            setBudgetRange(event.target.value);
                            clearFieldError("budgetRange");
                        }}
                    >
                        <option value="">{t.placeholders.selectRange}</option>
                        {budgetRangeValues.map((range) => (
                            <option key={range} value={range}>
                                {t.budgetRanges[range]}
                            </option>
                        ))}
                    </select>
                </label>

                {budgetRange === "Custom budget" && (
                    <label
                        className={`contact-field ${validationError?.field === "customBudget"
                            ? "contact-field--invalid"
                            : ""
                            }`}
                        data-contact-field="customBudget"
                    >
                        <span>
                            {t.fields.customBudget} <em>*</em>
                        </span>
                        <input
                            name="customBudget"
                            required
                            aria-required="true"
                            aria-invalid={validationError?.field === "customBudget"}
                            placeholder={t.placeholders.customBudget}
                            type="text"
                            onInput={() => clearFieldError("customBudget")}
                        />
                    </label>
                )}

                <label
                    className={`contact-field ${validationError?.field === "deadline"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="deadline"
                >
                    <span>
                        {t.fields.deadline} <em>*</em>
                    </span>
                    <select
                        name="deadline"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "deadline"}
                        value={deadline}
                        onChange={(event) => {
                            setDeadline(event.target.value);
                            setSpecificDeadline("");
                            clearFieldError("deadline");
                        }}
                    >
                        <option value="">
                            {t.placeholders.selectTimeframe}
                        </option>
                        {deadlineOptionValues.map((option) => (
                            <option key={option} value={option}>
                                {t.deadlineOptions[option]}
                            </option>
                        ))}
                    </select>
                </label>

                {deadline === "I have a specific date" && (
                    <div
                        className={`contact-field contact-field--calendar ${validationError?.field === "specificDeadline"
                            ? "contact-field--invalid"
                            : ""
                            }`}
                        data-contact-field="specificDeadline"
                    >
                        <span>
                            {t.fields.requestedDate} <em>*</em>
                        </span>

                        <DeadlineCalendar
                            name="specificDeadline"
                            value={specificDeadline}
                            onChange={(value) => {
                                setSpecificDeadline(value);
                                clearFieldError("specificDeadline");
                            }}
                        />
                    </div>
                )}

                <label className="contact-field contact-field--wide">
                    <span>
                        {t.fields.references} <em>{t.fields.optional}</em>
                    </span>
                    <input
                        name="references"
                        placeholder={t.placeholders.references}
                        type="text"
                    />
                </label>

                <label
                    className={`contact-field contact-field--wide ${validationError?.field === "details"
                        ? "contact-field--invalid"
                        : ""
                        }`}
                    data-contact-field="details"
                >
                    <span>
                        {t.fields.details} <em>*</em>
                    </span>
                    <textarea
                        name="details"
                        required
                        aria-required="true"
                        aria-invalid={validationError?.field === "details"}
                        placeholder={t.placeholders.details}
                        rows={8}
                        onInput={() => clearFieldError("details")}
                    />
                </label>
            </div>

            <label
                className={`contact-form__terms ${validationError?.field === "termsAccepted"
                    ? "contact-form__terms--invalid"
                    : ""
                    }`}
                data-contact-field="termsAccepted"
            >
                <input
                    checked={termsAccepted}
                    name="termsAccepted"
                    required
                    aria-required="true"
                    aria-invalid={validationError?.field === "termsAccepted"}
                    type="checkbox"
                    onChange={(event) => {
                        setTermsAccepted(event.target.checked);
                        clearFieldError("termsAccepted");
                    }}
                />

                <span className="contact-form__terms-box" aria-hidden="true">
                    ✓
                </span>

                <span>
                    {t.terms.prefix}{" "}
                    <a
                        href={localizePath(locale, "/terms")}
                        target="_blank"
                        rel="noreferrer"
                    >
                        {t.terms.link}
                    </a>{" "}
                    {t.terms.suffix}
                </span>
            </label>

            <label className="contact-form__honeypot" aria-hidden="true">
                {t.honeypot}
                <input
                    autoComplete="off"
                    name="website"
                    tabIndex={-1}
                    type="text"
                />
            </label>

            <div className="contact-form__footer">
                <p>{t.footer}</p>

                <button
                    className="contact-form__submit"
                    disabled={!termsAccepted || status === "sending"}
                    type="submit"
                >
                    {status === "sending" ? t.sending : t.submit}
                    <span aria-hidden="true">↗</span>
                </button>
            </div>

            {message && (
                <p
                    className={`contact-form__message contact-form__message--${status}`}
                    role={status === "error" ? "alert" : "status"}
                >
                    {message}
                </p>
            )}
        </form>
    );
}
