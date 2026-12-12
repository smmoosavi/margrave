import { styleText } from 'node:util';
import type { Message } from './message.ts';

export function logMessage(message: Message) {
  switch (message.type) {
    case 'invalid-border-import': {
      console.log(
        styleText(
          'yellow',
          `    invalid border import: ${styleText(
            ['red', 'bold'],
            message.dependency,
          )} -> ${styleText(
            ['green', 'bold'],
            message.correctDependency === null
              ? ' ?'
              : message.correctDependency,
          )}`,
        ),
      );
      return;
    }

    case 'invalid-absolute-import': {
      console.log(
        styleText(
          'yellow',
          `    invalid absolute import: ${styleText(
            ['red', 'bold'],
            message.dependency,
          )} -> ${styleText(['green', 'bold'], message.correctDependency)}`,
        ),
      );
      return;
    }
    case 'invalid-relative-import': {
      console.log(
        styleText(
          'yellow',
          `    invalid relative import: ${styleText(
            ['red', 'bold'],
            message.dependency,
          )} -> ${styleText(['green', 'bold'], message.correctDependency)}`,
        ),
      );
      return;
    }
    case 'border-less-file': {
      console.log(styleText('yellow', `    border-less file`));
      return;
    }
  }
}
