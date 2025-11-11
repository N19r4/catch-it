export const Board = ({ G, ctx, moves }) => {
  if (!G || !G.board) return <div>Ładowanie gry...</div>;

  const collected = G.playerCollections[ctx.currentPlayer] || [];
  // console.log(G.playerCollections);

  return (
    <div style={{ textAlign: 'center' }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 200px)',
          justifyContent: 'center',
          gap: '10px',
          margin: '50px 0', 
          backgroundColor: '#f0f8ff', 
          padding: '30px', 
          borderRadius: '10px'}}
      >
        {G.board.map((card, index) => {
          return (
            <div
              key={index}
              style={{
                border: '1px solid gray',
                borderRadius: '8px',
                padding: '10px',
                width: '150px',
                height: '150px',
                cursor: card ? 'pointer' : 'default',
                backgroundColor: card ? 'white' : '#eee',
                position: 'relative',
                transition: 'transform 0.3s ease',
              }}
              onClick={() => card && moves.takeCard(card.id)}
              onMouseEnter={e => {
                if (card)
                  e.currentTarget.style.transform = `translateY(-5px)`;
              }}
              onMouseLeave={e => {
                if (card)
                  e.currentTarget.style.transform = `translateY(0)`;
              }}
            >
              {card ? (
                <>
                  <p>{card.color}</p>
                  <p>{card.size}</p>
                  <p>{card.mood}</p>
                </>
              ) : (
                <p style={{ color: '#999' }}>taken</p>
              )}
            </div>
          );
        })}
      </div>

      <div>
        {collected.map((card, index) => (
          <div
            key={card.id}
            style={{
              backgroundColor: '#fff',
              border: '2px solid green',
              borderRadius: '8px',
              padding: '10px',
              width: '150px',
              height: '150px',
              position: 'absolute',
              left: '50%',
              transform: `translateX(-50%) translateY(-${index * 5}px)`,
              zIndex: index,
              transition: 'transform 0.3s ease',
            }}
          >
            <p>{card.color}</p>
            <p>{card.size}</p>
            <p>{card.mood}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
