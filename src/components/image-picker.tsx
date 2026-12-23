import { type ChangeEvent, type ReactNode, useRef } from "react";

import { MAX_ASSET_SIZE } from "#/lib/limits";

type ImagePickerProps = {
  /** Renders the button that opens the file picker, so it can be reached with the keyboard. */
  children: (open: () => void) => ReactNode;
  onError: (message: string) => void;
  onPick: (file: File) => void;
};

export default function ImagePicker(props: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Lets the same file be picked again after an error.
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) props.onError("Choose an image file.");
    else if (file.size > MAX_ASSET_SIZE) props.onError("Choose an image no larger than 50 MB.");
    else props.onPick(file);
  };

  return (
    <>
      {props.children(() => inputRef.current?.click())}
      <input ref={inputRef} type={"file"} accept={"image/*"} hidden onChange={handleChange} />
    </>
  );
}
