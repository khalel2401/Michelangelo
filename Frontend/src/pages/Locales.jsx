import {useNavigate} from "react-router-dom";
import { LocalManager } from "../components/localManager.jsx";
import Button from "@mui/material/Button";

export default function Locales({ role }) {
    const navigate = useNavigate();
    
    return (
        <div className= "right" id="right">
            <div className="Locales">
                <div className="tabs-nav">
                </div>
                <div className="tab-content">
                    <LocalManager role={role} />
                </div>
                <Button variant="contained" onClick={() => navigate('/')}>Volver al menu</Button>
            </div>
        </div>
    );
}