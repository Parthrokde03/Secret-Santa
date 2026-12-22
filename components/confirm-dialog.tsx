import { type ReactNode, type RefObject, useId } from "react";

type Props = {
  dialogRef: RefObject<HTMLDialogElement | null>;
  title: string;
  children: ReactNode;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
};

export function ConfirmDialog({ dialogRef, title, children, confirm, cancel, onConfirm }: Props) {
  const id = useId();
  const close = () => dialogRef.current?.close();
  return (
    <dialog ref={dialogRef} aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}>
      <h2 id={`${id}-title`}>{title}</h2>
      <p id={`${id}-text`}>{children}</p>
      <div className="actions">
        <button
          type="button"
          className="button"
          onClick={() => {
            close();
            onConfirm();
          }}
        >
          {confirm}
        </button>
        <button type="button" className="button button-plain" onClick={close}>
          {cancel}
        </button>
      </div>
    </dialog>
  );
}
