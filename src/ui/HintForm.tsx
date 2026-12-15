import { useRef } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { unavailableMessages } from '../ai/protocol';
import { ATTEMPT_LIMIT, BEST_TITLE, HINT_LIMIT, charCount } from '../game/rules';
import type { Violation } from '../game/rules';
import { Button } from '../shimana-ui/ui/button/Button';
import * as styles from './game.css';
import type { SendStatus } from './useDailyGame';

const violationMessage = ({ kind, label }: Violation) =>
  kind === 'answer' ? `お題の「${label}」が含まれています。` : `NGワードの「${label}」が含まれています。`;

const goal = `${BEST_TITLE.limit}文字以下の説明で1回目に当たると「${BEST_TITLE.label}」`;

export const HintForm = ({ hint, onChange, violation, round, status, revealing, quotaEmpty, onSubmit }: {
  hint: string;
  onChange: (hint: string) => void;
  violation?: Violation;
  round: number;
  status: SendStatus;
  revealing: boolean;
  quotaEmpty: boolean;
  onSubmit: () => void;
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const count = charCount(hint);
  const over = count > HINT_LIMIT;
  const locked = status.kind === 'sending' || revealing;
  const blocked = count === 0 || over || violation !== undefined || quotaEmpty;
  const error = violation ? violationMessage(violation) : over ? `${HINT_LIMIT}文字以内にしてください。` : undefined;
  const failure = quotaEmpty ? 'limit' : status.kind === 'failed' ? status.code : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!blocked && !locked) onSubmit();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter') return;
    // Safariは変換を確定するEnterでisComposingがfalseになるため、keyCodeの229も見る。
    if (event.nativeEvent.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    formRef.current?.requestSubmit();
  };

  return (
    <form className={styles.form} ref={formRef} onSubmit={handleSubmit} noValidate>
      <div className={styles.fieldHead}>
        <label className={styles.label} htmlFor="hint">説明({round}/{ATTEMPT_LIMIT}回目)</label>
        <p className={over ? styles.counterOver : styles.counter}>{count}/{HINT_LIMIT}文字</p>
      </div>
      <textarea
        className={styles.textarea}
        id="hint"
        name="hint"
        rows={2}
        value={hint}
        onChange={(event) => onChange(event.currentTarget.value)}
        onKeyDown={handleKeyDown}
        placeholder={round === 1 ? 'お題から思い浮かぶことを短く' : '今度は別の角度から'}
        autoComplete="off"
        enterKeyHint="send"
        readOnly={locked}
        aria-invalid={error !== undefined}
        aria-describedby="hint-note"
      />
      <p className={error ? styles.fieldError : styles.fieldNote} id="hint-note" aria-live="polite">
        {error ?? (round === 1 ? goal : '前の説明もあわせて、AIが読みます。')}
      </p>
      <Button type="submit" size="lg" fullWidth className={styles.submit} disabled={blocked} aria-disabled={locked}>
        {locked ? (revealing ? 'AIが答えています' : 'AIが考えています') : 'AIに当ててもらう'}
      </Button>
      <p className={styles.statusLine} role="status">{failure && unavailableMessages[failure]}</p>
    </form>
  );
};
