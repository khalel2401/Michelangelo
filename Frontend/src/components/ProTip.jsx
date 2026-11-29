import Box from '@mui/material/Box';
import SvgIcon from '@mui/material/SvgIcon';
import Typography from '@mui/material/Typography';

function LightBulbIcon(props) {
  return (
    <SvgIcon {...props}>
      <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6C7.8 12.16 7 10.63 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z" />
    </SvgIcon>
  );
}

export default function ProTip() {
  let tip = 'ERROR';
  switch (Math.floor(Math.random() * 16) + 1){ //genera un numero aleatorio para elegir entre distintos tips
    case 1:
      tip = 'Pone bien tu contraseña.';
      break;
    case 2:
      tip = 'Las mayusculas existen.';
      break;
    case 3:
      tip = 'No mires a dios a los ojos.';
      break;
    case 4:
      tip = 'No busques conocimiento de algo que tu cabeza no pueda comprender.';
      break;
    case 5:
      tip = 'Lo malo de ser mas rapido que la luz, es que solo vivirás en la oscuridad.';
      break;
    case 6:
      tip = 'Teme a la vieja sangre.';
      break;
    case 7:
      tip = 'Alabado sea el sol.';
      break;
    case 8:
      tip = 'El loco que no pertenece a esta era, el misterioso gobernante sobre la niebla gris, el rey del amarillo y el negro que ejerce la buena suerte.';
      break;
    case 9:
      tip = 'Quien tiene un porqué para vivir puede soportar casi cualquier cómo.';
      break;
    case 10:
      tip = 'Cuando no estas parado, definitivamente estas sentado';
      break;
    case 11:
      tip = '¡Ajustate el wiimote en la muñeca para evitar accidentes!';
      break;
    case 12:
      tip = 'Yakuzas reales prefieren usar mando';
      break;
    case 13:
      tip = 'Se robaron la pala, quedó la pura escoba.';
      break;
    case 14:
      tip = 'Necesitas tomar agua todos los dias.';
      break;
    case 15:
      tip = 'Tomate tu tiempo.';
      break;
    case 16:
      tip = 'Con humanidad y democracia nunca han sido liberados los pueblos.';
      break;
    case 17:
      tip = 'Ah-yeah-yeah-yeah (ah-yeah-yeah-yeah) -- Yeah-yeah (yeah-yeah) -- Ah-yeah-yeah-yeah (ah-yeah-yeah-yeah) -- ¿Quién sabe si mañana no te vuelvo a ver? -- Vamo a olvidarno de lo correcto -- Me quiero portar mal, te lo hago saber -- La nota ya me hizo el efecto -- ¿Por qué tú me bailas así? -- Como si estuviéramo en la cama -- Que rica te tienes que sentir esnuita, sin nada -- Dime cuándo y nos vamos a ir -- Que se no acaba el tiempo -- Ya te tienes que decidir -- Si vienes o lo deja para luego -- Baby, hoy sí que me puse yo pa ti -- Porque así freaky fue que tú me bailaste a mí -- Moviéndote, twerking, de espalda te vi el G-string -- Im sorry si, freqüito me puso el verte así -- Erótico se puso el encuentro entre tú y yo -- Olvida si es correcto y el momento vívetelo -- Si a mí, mami, tú me permite fluir -- Vera que fácil yo te llevo al éxtasi -- No queda casi pa que cierren esto aquí -- Ya etamo horny que e lo que hacemo aquí -- ¿Por qué tú me bailas así? -- Como si estuviéramo en la cama -- Que rica te tienes que sentir esnuita, sin nada -- Dime cuándo y nos vamos a ir -- Que se no acaba el tiempo -- Ya te tienes que decidir -- Si vienes o lo deja para luego -- Nadie está mirando -- Y tampoco no se ve, hay poca lu -- Mi mente pensando -- Con gana de saber cómo en la cama te ve tú -- Si supiera este efecto me provoca hacer (hacer) -- Pa experimentar contigo varia pose (pose) -- Es que a mí todavía no me conoces -- Como Calderón: "Esto es pa que te lo goces" -- Yo sabía que esto pasaría -- Que tú terminaría amenecía en mi cama -- Despué de esta noche to se olvida -- Y si quiere otro día a cualquier hora me llamas -- Yo sabía que esto pasaría -- Que tú terminaría amenecía en mi cama (-ma, yeah) -- Despué de esta noche to se olvida -- Y si quiere otro día a cualquier hora me llamas (-mas, yeah) -- ¿Por qué tú me bailas así? -- Como si estuviéramo en la cama -- Que rica te tienes que sentir esnuita, sin nada -- Dime cuándo y nos vamos a ir -- Que se no acaba el tiempo -- Ya te tienes que decidir -- Si vienes o lo deja para luego -- ¿Quién sabe si mañana no te vuelvo a ver? -- Vamo a olvidarno de lo correcto -- Me quiero portar mal, te lo hago saber -- La nota ya me hizo el efecto (yah) -- Ra Rauw, ay -- Ra Rauw Alejandro -- Chencho, Chencho -- Chencho Corleone, baby -- Dímelo Nigel, ey -- Con Naisgai (tun-tun-tun-tun-tun-tun-tun), hey -- Duran The Coach -- Duars Entertainment -- Con los Sensei -- Dímelo Colla, ay -- Pina Records (yah)';
      break;  
    default:
      tip = 'ERROR DE RANDOM';
      break;
  }
  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="body2" gutterBottom sx={{ mt: 1, mb: 2, color: 'text.secondary', fontSize: '1rem', textAlign: 'center' }}>
        <LightBulbIcon sx={{ mr: 1, verticalAlign: 'middle', align: 'center' }} />
        Consejo: {tip}
      </Typography>
    </Box>
  );
}