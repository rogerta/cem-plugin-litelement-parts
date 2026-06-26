import { Parser } from "htmlparser2"

export default function myPlugin() {
  return {
    name: 'cem-plugin-litelement-parts',

    analyzePhase({ts, node, _, context}) {
      // The filename is used to build a unique key in the context to store
      // part information.  This information is then used in moduleLinkPhase()
      // to create the CSS part properties in the manifest.
      const filename = node.getSourceFile()?.fileName

      switch (node.kind) {
        case ts.SyntaxKind.ClassDeclaration:
          // A class declaration is expected to happen before an html
          // template string.  Save a unique string to hold the parts for the
          // last class processed.
          const key = `${filename}:${node.name?.getText()}:parts`
          context.lastClassPartsKey = key
          break

        case ts.SyntaxKind.TaggedTemplateExpression:
          if (!context.lastClassPartsKey) {
            if (context.dev) {
              console.log(`${filename}: An html template string appears before the first class in the file.  To include it automatically move it to after the class.`)
            }
            break
          }

          // If this is not an html template string, just ignore.
          if (node.tag?.getText() !== 'html') {
            break
          }

          // htmlparser2 seems to have trouble parsing multiline comments, so
          // replace all newlines with spaces.  Below, runs of multiple spaces
          // will be coalecsed.
          let template = node.template?.getText().slice(1, -1)
                  .replaceAll('\n', ' ')

          // Replaced escaped backticks with just a backtick.
          template = template.replaceAll('\\`', '`')

          if (!template) {
            if (context.dev) {
              console.log(`${filename}: An html template is empty.`)
            }
            break
          }

          // All the parts declared in the component accumulate here while
          // parsing.  Once the parsing is complete, the parts are transferred
          // to the context.
          let parts = []

          // all comments for a part accumulate here while parsing.  Once the
          // parsing is complete, the comments are transferred to an entry in
          // `parts`.
          let comments = []

          const parser = new Parser({
            onopentag(tagName, attributes) {
              if (attributes.part) {
                const name = attributes.part
                // Remove runs of spaces.
                const description = comments?.join(' ').replace(/ +/g, ' ')

                parts.push({name, description})
              }

              // Always clear the comments.  We are only looking for comments
              // that come right before the part.
              comments = []
            },
            oncomment(text) {
              comments.push(text.trim())
            }
          })
          parser.write(template)
          parser.end()

          // Add the parts to the context.  At module link time, each class
          // will update it's module document with the correct part info.
          if (parts.length > 0) {
            let contextPartsRef = context[context.lastClassPartsKey] || []
            contextPartsRef = contextPartsRef.concat(parts)
            context[context.lastClassPartsKey] = contextPartsRef
          }
          break
      }
    },

    moduleLinkPhase({moduleDoc, context}) {
      moduleDoc.declarations
          .filter(decl => decl.kind === 'class')
          .map(decl => {
            const key = `${moduleDoc.path}:${decl.name}:parts`
            if (context[key]) {
              decl.cssParts = decl.cssParts || []
              decl.cssParts = decl.cssParts.concat(context[key])
            }
          })
    },

    initialize({ts, customElementsManifest, context}) {},
    collectPhase({ts, node, context}){},
    packageLinkPhase({customElementsManifest, context}){},
  }
}
