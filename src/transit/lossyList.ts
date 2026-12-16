import { z } from 'zod';

/** A list that skips entries it can't read. The feeds sometimes include a broken one (an out-of-service bus with
 * no timestamp, say), and that shouldn't cost the rest. If nothing in it is readable, the format has changed, and
 * that still fails. */
export function lossyList<T extends z.ZodType>(entry: T) {
  return z.array(z.unknown()).transform((entries, context): z.output<T>[] => {
    const results = entries.map((value) => entry.safeParse(value));
    const readable = results.flatMap((result) => result.success ? [result.data] : []);
    if (entries.length && !readable.length) {
      context.addIssue({ code: 'custom', message: `None of ${entries.length} entries could be read: ${results[0].error?.message}` });
      return z.NEVER;
    }
    return readable;
  });
}
