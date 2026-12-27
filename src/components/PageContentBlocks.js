export default function PageContentBlocks({ sections = [], headingTag = 'h2' }) {
  const Heading = headingTag === 'h3' ? 'h3' : 'h2';

  return (Array.isArray(sections) ? sections : []).map((section, sectionIndex) => (
    <div key={`${section.heading || 'section'}-${sectionIndex}`} className="page-content-section">
      {section.heading ? <Heading>{section.heading}</Heading> : null}
      {(section.blocks || []).map((block, blockIndex) => {
        const key = `${sectionIndex}-${blockIndex}`;
        if (block.type === 'ul') {
          return (
            <ul key={key}>
              {(block.items || []).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          );
        }
        if (block.type === 'h3') {
          return <h3 key={key}>{block.text}</h3>;
        }
        return block.text ? <p key={key}>{block.text}</p> : null;
      })}
    </div>
  ));
}
