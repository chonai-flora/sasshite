import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import * as styles from "./field.css";

type CommonProps = {
  label: string;
  help?: string;
  error?: string;
  optional?: boolean;
};

type ControlProps = {
  id: string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
};

const withClass = (base: string, className?: string) => (className ? `${base} ${className}` : base);

// ラベル、補足、エラーと入力欄の関連付けを3種類の入力で揃えるための共通部分。
const FieldShell = ({
  label,
  help,
  error,
  optional,
  id: providedId,
  children,
}: CommonProps & { id?: string; children: (control: ControlProps) => ReactNode }) => {
  const generatedId = useId();
  const id = providedId ?? generatedId;
  const message = error ?? help;
  const messageId = message ? `${id}-message` : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
        {optional && <span className={styles.optional}>任意</span>}
      </label>
      {children({ id, "aria-describedby": messageId, "aria-invalid": error ? true : undefined })}
      {message && (
        <p className={error ? styles.error : styles.help} id={messageId}>
          {message}
        </p>
      )}
    </div>
  );
};

export const TextField = ({
  label,
  help,
  error,
  optional,
  id,
  className,
  ...props
}: CommonProps & InputHTMLAttributes<HTMLInputElement>) => (
  <FieldShell label={label} help={help} error={error} optional={optional} id={id}>
    {(control) => <input {...control} {...props} className={withClass(styles.input, className)} />}
  </FieldShell>
);

export const TextareaField = ({
  label,
  help,
  error,
  optional,
  id,
  className,
  ...props
}: CommonProps & TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <FieldShell label={label} help={help} error={error} optional={optional} id={id}>
    {(control) => <textarea {...control} {...props} className={withClass(styles.textarea, className)} />}
  </FieldShell>
);

// 選択肢が少なく検索が不要な場面ではネイティブのselectで足りるため、Radix Selectは使わない。
export const SelectField = ({
  label,
  help,
  error,
  optional,
  id,
  className,
  children,
  ...props
}: CommonProps & SelectHTMLAttributes<HTMLSelectElement>) => (
  <FieldShell label={label} help={help} error={error} optional={optional} id={id}>
    {(control) => (
      <span className={styles.selectControl}>
        <select {...control} {...props} className={withClass(styles.select, className)}>
          {children}
        </select>
      </span>
    )}
  </FieldShell>
);
