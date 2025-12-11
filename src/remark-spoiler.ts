const spoilerConstruct = {
  name: 'spoiler',
  tokenize: tokenizeSpoiler,
};

function tokenizeSpoiler(effects: any, ok: any, nok: any) {
  let openCount = 0;

  return start;

  function start(code: number) {
    if (code !== 33) return nok(code);

    effects.enter('spoiler');
    effects.enter('spoilerSequence');
    return consumeOpen(code);
  }

  function consumeOpen(code: number) {
    if (code === 33) {
      effects.consume(code);
      openCount++;
      if (openCount < 3) return consumeOpen;

      effects.exit('spoilerSequence');

      return contentStart;
    }
    if (openCount < 3) {
      effects.exit('spoilerSequence');
      effects.exit('spoiler');
      return nok(code);
    }

    effects.exit('spoilerSequence');
    return contentStart(code);
  }

  function contentStart(code: number) {
    if (code === null) return nok(code);
    effects.enter('text');

    return consumeContent(code);
  }

  function consumeContent(code: number) {
    if (code === null) return nok(code);

    if (code === 33) {
      effects.exit('text');

      return effects.attempt(
        { tokenize: tokenizeClose },
        after,
        restoreContentAndConsumeLiteral
      )(code);
    }

    effects.consume(code);
    return consumeContent;
  }

  function restoreContentAndConsumeLiteral(code: number) {
    effects.enter('text');
    effects.consume(code);
    return consumeContent;
  }

  function tokenizeClose(effects: any, ok: any, nok: any) {
    let closeCount = 0;
    return startClose;

    function startClose(code: number) {
      if (code === 33) {
        effects.enter('spoilerSequence');
        return consumeClose(code);
      }
      return nok(code);
    }

    function consumeClose(code: number) {
      if (code === 33) {
        effects.consume(code);
        closeCount++;
        if (closeCount < 3) return consumeClose;
        effects.exit('spoilerSequence');
        return ok;
      }
      effects.exit('spoilerSequence');
      return nok(code);
    }
  }

  function after(code: number) {
    effects.exit('spoiler');
    return ok(code);
  }
}

const spoilerSyntax = () => {
  return {
    text: {
      33: spoilerConstruct,
    }
  }
};

const fromMarkdownExtension = {
  enter: {
    spoiler: function (this: any, token: any) {
      this.enter(
        {
          type: 'spoiler',
          children: [],
          data: {
            hName: 'span',
            hProperties: { className: ['spoiler'] },
          },
        },
        token
      );
    },
  },
  exit: {
    spoiler: function (this: any, token: any) {
      this.exit(token);
    },
  },
};

export function remarkSpoiler() {
  // @ts-ignore
  const data = this.data();

  function add(key: string, value: unknown) {
    if (Array.isArray(data[key])) {
      (data[key] as unknown[]).push(value);
    } else {
      data[key] = [value];
    }
  }

  add('micromarkExtensions', spoilerSyntax());
  add('fromMarkdownExtensions', fromMarkdownExtension);
}