/**
 * One error type for every browser toolbox utility (D15), with a plain message
 * a page can show as it is. Pages switch on `code`, never on the message.
 */
export type ToolboxErrorCode =
  | 'empty'
  | 'too-large'
  | 'too-many'
  | 'too-few'
  | 'too-long'
  | 'wrong-type'
  | 'encrypted'
  | 'unreadable'
  | 'bad-range'
  | 'bad-input'
  | 'unsupported'
  | 'bad-pattern'
  | 'too-different'
  | 'timeout'
  | 'cancelled';

export class ToolboxError extends Error {
  readonly code: ToolboxErrorCode;
  constructor(code: ToolboxErrorCode, message: string) {
    super(message);
    this.name = 'ToolboxError';
    this.code = code;
  }
}

export const isToolboxError = (e: unknown): e is ToolboxError => e instanceof ToolboxError;
