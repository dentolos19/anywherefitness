import { type ChangeEvent, type ReactNode, useRef, useState } from "react";

import { preparePhoto } from "#/lib/photo";

type ImagePickerProps = {
  /** Renders the button that opens the file picker, so it can be reached with the keyboard. */
  children: (open: () => void, preparing: boolean) => ReactNode;
  onError: (message: string) => void;
  onPick: (file: File) => void;
  /** Lets a form wait, so it is not submitted without the photo. */
  onPreparingChange?: (preparing: boolean) => void;
};

/** Picks an image and makes it ready to upload. */
export default function ImagePicker(props: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preparing, setPreparing] = useState(false);

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    if (!file) return;

    setPreparing(true);
    props.onPreparingChange?.(true);
    try {
      props.onPick(await preparePhoto(file));
    } catch (error) {
      props.onError(error instanceof Error ? error.message : "This image could not be opened.");
    }
    setPreparing(false);
    props.onPreparingChange?.(false);
  };

  return (
    <>
      {props.children(() => inputRef.current?.click(), preparing)}
      <input ref={inputRef} type={"file"} accept={"image/*"} hidden onChange={handleChange} />
    </>
  );
}
