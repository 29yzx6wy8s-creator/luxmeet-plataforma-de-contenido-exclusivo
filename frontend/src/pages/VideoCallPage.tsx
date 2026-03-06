import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Video, VideoOff, Mic, MicOff, PhoneOff, Users, Copy, Check, Loader2, SwitchCamera } from 'lucide-react';
import { toast } from 'sonner';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { 
  useJoinRoom, 
  useLeaveRoom, 
  useGetRoomParticipants, 
  useSendSignalToRoom, 
  useGetSignals, 
  useClearSignals 
} from '../hooks/useQueries';
import { Principal } from '@dfinity/principal';

interface PeerConnection {
  peerId: string;
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

interface RoomParticipant {
  id: string;
  name: string;
  stream?: MediaStream;
}

const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
    { urls: 'stun:stun2.l.google.com:19302' },
    { urls: 'stun:stun3.l.google.com:19302' },
    { urls: 'stun:stun4.l.google.com:19302' },
  ],
  iceCandidatePoolSize: 10,
};

export default function VideoCallPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ from: '/videollamada' }) as { roomId?: string; autoJoin?: string };
  const { identity } = useInternetIdentity();
  const [isInCall, setIsInCall] = useState(false);
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [roomId, setRoomId] = useState('');
  const [joinRoomId, setJoinRoomId] = useState('');
  const [participants, setParticipants] = useState<RoomParticipant[]>([]);
  const [copied, setCopied] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [currentFacingMode, setCurrentFacingMode] = useState<'user' | 'environment'>('user');
  const [isSwitchingCamera, setIsSwitchingCamera] = useState(false);
  
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, PeerConnection>>(new Map());
  const roomIdRef = useRef<string>('');
  const processedSignalsRef = useRef<Set<string>>(new Set());
  const knownParticipantsRef = useRef<Set<string>>(new Set());
  const pendingIceCandidatesRef = useRef<Map<string, RTCIceCandidateInit[]>>(new Map());
  const isProcessingSignalsRef = useRef(false);
  const connectionAttemptsRef = useRef<Map<string, number>>(new Map());

  const { mutateAsync: joinRoomMutation } = useJoinRoom();
  const { mutateAsync: leaveRoomMutation } = useLeaveRoom();
  const { mutateAsync: sendSignalToRoom } = useSendSignalToRoom();
  const { data: signals = [], refetch: refetchSignals } = useGetSignals();
  const { mutateAsync: clearSignals } = useClearSignals();
  const { data: roomParticipants = [], refetch: refetchParticipants } = useGetRoomParticipants(roomIdRef.current, isInCall);

  const myPrincipal = identity?.getPrincipal().toString() || '';

  // Auto-join room if roomId is provided in URL
  useEffect(() => {
    if (searchParams.roomId && !isInCall && !isJoining && identity) {
      setJoinRoomId(searchParams.roomId);
      // Auto-join after a short delay
      setTimeout(() => {
        joinCall(searchParams.roomId);
      }, 500);
    }
  }, [searchParams.roomId, identity]);

  // Attach local stream to video element
  useEffect(() => {
    if (localStreamRef.current && localVideoRef.current && isInCall) {
      localVideoRef.current.srcObject = localStreamRef.current;
      localVideoRef.current.muted = true;
      localVideoRef.current.play().catch(err => {
        console.log('Autoplay prevented:', err);
      });
    }
  }, [isInCall]);

  // Monitor room participants and initiate connections
  useEffect(() => {
    if (!isInCall || !identity || roomParticipants.length === 0) return;

    const currentParticipants = roomParticipants.map(p => p.toString());
    
    // Find new participants
    const newParticipants = currentParticipants.filter(
      p => p !== myPrincipal && !knownParticipantsRef.current.has(p)
    );

    // Initiate connections with new participants
    newParticipants.forEach(async (participantId) => {
      knownParticipantsRef.current.add(participantId);
      
      // Only create offer if we don't already have a connection AND our principal is "lower"
      if (!peerConnectionsRef.current.has(participantId) && myPrincipal < participantId) {
        console.log(`[${participantId.slice(0, 8)}] Iniciando conexión (soy el iniciador)`);
        await handlePeerJoin(participantId);
      } else if (!peerConnectionsRef.current.has(participantId)) {
        console.log(`[${participantId.slice(0, 8)}] Esperando oferta`);
      }
    });

    // Remove participants who left
    const leftParticipants = Array.from(knownParticipantsRef.current).filter(
      p => !currentParticipants.includes(p)
    );
    
    leftParticipants.forEach((participantId) => {
      console.log(`[${participantId.slice(0, 8)}] Participante salió de la sala`);
      knownParticipantsRef.current.delete(participantId);
      connectionAttemptsRef.current.delete(participantId);
      handlePeerDisconnect(participantId);
    });

  }, [roomParticipants, isInCall, identity, myPrincipal]);

  // Process incoming WebRTC signals
  useEffect(() => {
    if (!isInCall || !identity || signals.length === 0 || isProcessingSignalsRef.current) return;

    const processSignals = async () => {
      isProcessingSignalsRef.current = true;
      
      try {
        for (const signal of signals) {
          const signalId = `${signal.sender.toString()}-${Date.now()}-${signal.message.substring(0, 30)}`;
          
          if (processedSignalsRef.current.has(signalId)) continue;
          processedSignalsRef.current.add(signalId);

          // Clean old processed signals (keep last 100)
          if (processedSignalsRef.current.size > 100) {
            const arr = Array.from(processedSignalsRef.current);
            processedSignalsRef.current = new Set(arr.slice(-100));
          }

          try {
            const data = JSON.parse(signal.message);
            const senderId = signal.sender.toString();
            
            // Ignore signals from self
            if (senderId === myPrincipal) continue;
            
            // Check if this signal is for us
            if (data.targetPeer && data.targetPeer !== myPrincipal) {
              continue;
            }
            
            if (data.type === 'offer' && data.roomId === roomIdRef.current) {
              console.log(`[${senderId.slice(0, 8)}] Recibida oferta`);
              await handleOffer(senderId, data.offer);
            } else if (data.type === 'answer' && data.roomId === roomIdRef.current) {
              console.log(`[${senderId.slice(0, 8)}] Recibida respuesta`);
              await handleAnswer(senderId, data.answer);
            } else if (data.type === 'ice-candidate' && data.roomId === roomIdRef.current) {
              await handleIceCandidate(senderId, data.candidate);
            }
          } catch (error) {
            console.error('Error procesando señal:', error);
          }
        }

        // Clear signals after processing
        if (signals.length > 0) {
          await clearSignals();
        }
      } finally {
        isProcessingSignalsRef.current = false;
      }
    };

    processSignals();
  }, [signals, isInCall, identity, clearSignals, myPrincipal]);

  const createPeerConnection = useCallback((peerId: string): RTCPeerConnection => {
    console.log(`[${peerId.slice(0, 8)}] Creando conexión peer`);
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Add local stream tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        if (localStreamRef.current) {
          console.log(`[${peerId.slice(0, 8)}] Añadiendo track ${track.kind}`);
          pc.addTrack(track, localStreamRef.current);
        }
      });
    }

    // Handle incoming stream
    pc.ontrack = (event) => {
      console.log(`[${peerId.slice(0, 8)}] Recibido track ${event.track.kind}`);
      const [remoteStream] = event.streams;
      
      setParticipants((prev) => {
        const existing = prev.find((p) => p.id === peerId);
        if (existing) {
          return prev.map((p) =>
            p.id === peerId ? { ...p, stream: remoteStream } : p
          );
        }
        return [...prev, { id: peerId, name: `Participante ${prev.length}`, stream: remoteStream }];
      });

      const peerConn = peerConnectionsRef.current.get(peerId);
      if (peerConn) {
        peerConn.stream = remoteStream;
      }
    };

    // Handle ICE candidates
    pc.onicecandidate = async (event) => {
      if (event.candidate && roomIdRef.current) {
        try {
          await sendSignalToRoom({
            roomId: roomIdRef.current,
            message: JSON.stringify({
              type: 'ice-candidate',
              roomId: roomIdRef.current,
              candidate: event.candidate.toJSON(),
              targetPeer: peerId,
            }),
          });
        } catch (error) {
          console.error(`[${peerId.slice(0, 8)}] Error enviando ICE candidate:`, error);
        }
      }
    };

    pc.onconnectionstatechange = () => {
      console.log(`[${peerId.slice(0, 8)}] Estado de conexión: ${pc.connectionState}`);
      
      if (pc.connectionState === 'connected') {
        console.log(`[${peerId.slice(0, 8)}] ✓ Conectado exitosamente`);
        connectionAttemptsRef.current.delete(peerId);
      } else if (pc.connectionState === 'failed') {
        console.log(`[${peerId.slice(0, 8)}] ✗ Conexión fallida`);
        
        // Retry connection if not too many attempts
        const attempts = connectionAttemptsRef.current.get(peerId) || 0;
        if (attempts < 3) {
          console.log(`[${peerId.slice(0, 8)}] Reintentando conexión (intento ${attempts + 1}/3)`);
          connectionAttemptsRef.current.set(peerId, attempts + 1);
          
          // Close and remove old connection
          pc.close();
          peerConnectionsRef.current.delete(peerId);
          
          // Retry after a short delay
          setTimeout(() => {
            if (isInCall && myPrincipal < peerId) {
              handlePeerJoin(peerId);
            }
          }, 2000);
        } else {
          console.log(`[${peerId.slice(0, 8)}] Máximo de reintentos alcanzado`);
          handlePeerDisconnect(peerId);
        }
      } else if (pc.connectionState === 'disconnected') {
        console.log(`[${peerId.slice(0, 8)}] Desconectado temporalmente`);
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log(`[${peerId.slice(0, 8)}] Estado ICE: ${pc.iceConnectionState}`);
    };

    peerConnectionsRef.current.set(peerId, { peerId, connection: pc });
    return pc;
  }, [sendSignalToRoom, isInCall, myPrincipal]);

  const handlePeerJoin = useCallback(async (peerId: string) => {
    if (peerId === myPrincipal) return;
    if (peerConnectionsRef.current.has(peerId)) {
      console.log(`[${peerId.slice(0, 8)}] Ya existe conexión`);
      return;
    }

    console.log(`[${peerId.slice(0, 8)}] Creando oferta`);
    const pc = createPeerConnection(peerId);

    try {
      const offer = await pc.createOffer({
        offerToReceiveAudio: true,
        offerToReceiveVideo: true,
      });
      await pc.setLocalDescription(offer);

      console.log(`[${peerId.slice(0, 8)}] Enviando oferta`);
      await sendSignalToRoom({
        roomId: roomIdRef.current,
        message: JSON.stringify({
          type: 'offer',
          roomId: roomIdRef.current,
          offer: offer,
          targetPeer: peerId,
        }),
      });
    } catch (error) {
      console.error(`[${peerId.slice(0, 8)}] Error creando oferta:`, error);
      handlePeerDisconnect(peerId);
    }
  }, [myPrincipal, createPeerConnection, sendSignalToRoom]);

  const handleOffer = useCallback(async (peerId: string, offer: RTCSessionDescriptionInit) => {
    if (peerId === myPrincipal) return;

    console.log(`[${peerId.slice(0, 8)}] Procesando oferta`);
    let pc = peerConnectionsRef.current.get(peerId)?.connection;
    
    if (!pc) {
      pc = createPeerConnection(peerId);
    }

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      
      // Process any pending ICE candidates
      const pendingCandidates = pendingIceCandidatesRef.current.get(peerId) || [];
      for (const candidate of pendingCandidates) {
        console.log(`[${peerId.slice(0, 8)}] Añadiendo ICE candidate pendiente`);
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error(`[${peerId.slice(0, 8)}] Error añadiendo ICE candidate pendiente:`, err);
        }
      }
      pendingIceCandidatesRef.current.delete(peerId);
      
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      console.log(`[${peerId.slice(0, 8)}] Enviando respuesta`);
      await sendSignalToRoom({
        roomId: roomIdRef.current,
        message: JSON.stringify({
          type: 'answer',
          roomId: roomIdRef.current,
          answer: answer,
          targetPeer: peerId,
        }),
      });
    } catch (error) {
      console.error(`[${peerId.slice(0, 8)}] Error manejando oferta:`, error);
      handlePeerDisconnect(peerId);
    }
  }, [myPrincipal, createPeerConnection, sendSignalToRoom]);

  const handleAnswer = useCallback(async (peerId: string, answer: RTCSessionDescriptionInit) => {
    const peerConn = peerConnectionsRef.current.get(peerId);
    if (!peerConn) {
      console.error(`[${peerId.slice(0, 8)}] No se encontró conexión`);
      return;
    }

    try {
      console.log(`[${peerId.slice(0, 8)}] Estableciendo respuesta`);
      await peerConn.connection.setRemoteDescription(new RTCSessionDescription(answer));
      
      // Process any pending ICE candidates
      const pendingCandidates = pendingIceCandidatesRef.current.get(peerId) || [];
      for (const candidate of pendingCandidates) {
        console.log(`[${peerId.slice(0, 8)}] Añadiendo ICE candidate pendiente`);
        try {
          await peerConn.connection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error(`[${peerId.slice(0, 8)}] Error añadiendo ICE candidate pendiente:`, err);
        }
      }
      pendingIceCandidatesRef.current.delete(peerId);
    } catch (error) {
      console.error(`[${peerId.slice(0, 8)}] Error manejando respuesta:`, error);
    }
  }, []);

  const handleIceCandidate = useCallback(async (peerId: string, candidate: RTCIceCandidateInit) => {
    const peerConn = peerConnectionsRef.current.get(peerId);
    
    if (!peerConn || !peerConn.connection.remoteDescription) {
      // Store for later
      const pending = pendingIceCandidatesRef.current.get(peerId) || [];
      pending.push(candidate);
      pendingIceCandidatesRef.current.set(peerId, pending);
      return;
    }

    try {
      await peerConn.connection.addIceCandidate(new RTCIceCandidate(candidate));
    } catch (error) {
      console.error(`[${peerId.slice(0, 8)}] Error añadiendo ICE candidate:`, error);
    }
  }, []);

  const handlePeerDisconnect = useCallback((peerId: string) => {
    console.log(`[${peerId.slice(0, 8)}] Desconectando`);
    const peerConn = peerConnectionsRef.current.get(peerId);
    if (peerConn) {
      peerConn.connection.close();
      peerConnectionsRef.current.delete(peerId);
    }

    pendingIceCandidatesRef.current.delete(peerId);
    setParticipants((prev) => prev.filter((p) => p.id !== peerId));
  }, []);

  const initializeMedia = async (facingMode: 'user' | 'environment' = 'user') => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          width: { ideal: 1280 }, 
          height: { ideal: 720 },
          facingMode: facingMode
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        },
      });

      localStreamRef.current = stream;
      
      // Immediately attach to video element
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
        localVideoRef.current.muted = true;
        try {
          await localVideoRef.current.play();
          console.log('✓ Video local iniciado correctamente');
        } catch (playError) {
          console.log('Video play requiere interacción del usuario:', playError);
        }
      }
      
      return stream;
    } catch (error) {
      console.error('Error al acceder a medios:', error);
      if (error instanceof Error) {
        if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
          throw new Error('Permiso denegado. Por favor, permite el acceso a la cámara y micrófono.');
        } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
          throw new Error('No se encontró cámara o micrófono. Verifica que estén conectados.');
        } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
          throw new Error('No se pudo acceder a la cámara o micrófono. Puede estar en uso por otra aplicación.');
        }
      }
      throw new Error('No se pudo acceder a la cámara o micrófono');
    }
  };

  const switchCamera = async () => {
    if (!isInCall || isSwitchingCamera) return;
    
    setIsSwitchingCamera(true);
    try {
      const newFacingMode = currentFacingMode === 'user' ? 'environment' : 'user';
      
      // Stop current stream
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      
      // Get new stream with different camera
      const newStream = await initializeMedia(newFacingMode);
      
      // Update all peer connections with new video track
      const videoTrack = newStream.getVideoTracks()[0];
      const audioTrack = newStream.getAudioTracks()[0];
      
      peerConnectionsRef.current.forEach((peerConn) => {
        const senders = peerConn.connection.getSenders();
        
        // Replace video track
        const videoSender = senders.find(sender => sender.track?.kind === 'video');
        if (videoSender && videoTrack) {
          videoSender.replaceTrack(videoTrack).catch(err => {
            console.error('Error reemplazando track de video:', err);
          });
        }
        
        // Ensure audio track is also updated
        const audioSender = senders.find(sender => sender.track?.kind === 'audio');
        if (audioSender && audioTrack) {
          audioSender.replaceTrack(audioTrack).catch(err => {
            console.error('Error reemplazando track de audio:', err);
          });
        }
      });
      
      // Update local video element
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = newStream;
        await localVideoRef.current.play();
      }
      
      // Update state
      setCurrentFacingMode(newFacingMode);
      localStreamRef.current = newStream;
      
      // Apply current camera/mic state to new stream
      if (!isCameraOn && videoTrack) {
        videoTrack.enabled = false;
      }
      if (!isMicOn && audioTrack) {
        audioTrack.enabled = false;
      }
      
      toast.success(newFacingMode === 'user' ? 'Cámara delantera activada' : 'Cámara trasera activada');
    } catch (error) {
      console.error('Error al cambiar cámara:', error);
      toast.error('No se pudo cambiar la cámara');
    } finally {
      setIsSwitchingCamera(false);
    }
  };

  const startCall = async () => {
    if (isStarting || !identity) return;
    
    setIsStarting(true);
    try {
      // Initialize media FIRST
      const stream = await initializeMedia(currentFacingMode);

      const generatedRoomId = Math.random().toString(36).substring(2, 10).toUpperCase();
      setRoomId(generatedRoomId);
      roomIdRef.current = generatedRoomId;
      
      // Join room on backend
      await joinRoomMutation(generatedRoomId);
      
      // Add self to known participants
      knownParticipantsRef.current.add(myPrincipal);
      
      // Set call state
      setIsInCall(true);
      setParticipants([{ 
        id: myPrincipal, 
        name: 'Tú', 
        stream: stream
      }]);
      
      toast.success('Videollamada iniciada correctamente');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al acceder a la cámara/micrófono';
      toast.error(errorMessage);
      console.error('Error al iniciar llamada:', error);
      
      // Clean up on error
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    } finally {
      setIsStarting(false);
    }
  };

  const joinCall = async (providedRoomId?: string) => {
    if (isJoining || !identity) return;

    const trimmedRoomId = (providedRoomId || joinRoomId).trim();
    
    if (!trimmedRoomId) {
      toast.error('Por favor, ingresa un ID de sala válido');
      return;
    }

    if (trimmedRoomId.length < 4) {
      toast.error('El ID de sala debe tener al menos 4 caracteres');
      return;
    }

    setIsJoining(true);
    try {
      // Initialize media FIRST
      const stream = await initializeMedia(currentFacingMode);

      const upperRoomId = trimmedRoomId.toUpperCase();
      setRoomId(upperRoomId);
      roomIdRef.current = upperRoomId;
      
      // Join room on backend
      await joinRoomMutation(upperRoomId);
      
      // Add self to known participants
      knownParticipantsRef.current.add(myPrincipal);
      
      // Set call state
      setIsInCall(true);
      setParticipants([{ 
        id: myPrincipal, 
        name: 'Tú', 
        stream: stream
      }]);

      toast.success(`Te has unido a la sala ${upperRoomId}`);
      setJoinRoomId('');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al unirse a la sala';
      toast.error(errorMessage);
      console.error('Error al unirse a la llamada:', error);
      
      // Clean up on error
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
        localStreamRef.current = null;
      }
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    } finally {
      setIsJoining(false);
    }
  };

  const handleJoinKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      joinCall();
    }
  };

  const endCall = async () => {
    console.log('Finalizando llamada...');
    
    // Leave room on backend
    if (roomIdRef.current) {
      try {
        await leaveRoomMutation(roomIdRef.current);
      } catch (error) {
        console.error('Error saliendo de la sala:', error);
      }
    }

    // Close all peer connections
    peerConnectionsRef.current.forEach((peerConn) => {
      peerConn.connection.close();
    });
    peerConnectionsRef.current.clear();

    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }

    setIsInCall(false);
    setRoomId('');
    roomIdRef.current = '';
    setParticipants([]);
    setIsCameraOn(true);
    setIsMicOn(true);
    setCurrentFacingMode('user');
    processedSignalsRef.current.clear();
    knownParticipantsRef.current.clear();
    pendingIceCandidatesRef.current.clear();
    connectionAttemptsRef.current.clear();
    
    toast.info('Videollamada finalizada');
  };

  const toggleCamera = () => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
        toast.info(videoTrack.enabled ? 'Cámara activada' : 'Cámara desactivada');
      }
    }
  };

  const toggleMic = () => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
        toast.info(audioTrack.enabled ? 'Micrófono activado' : 'Micrófono desactivado');
      }
    }
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    toast.success('ID de sala copiado al portapapeles');
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    return () => {
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
      peerConnectionsRef.current.forEach((peerConn) => {
        peerConn.connection.close();
      });
    };
  }, []);

  if (!identity) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-primary/5 py-8 flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Autenticación Requerida</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              Debes iniciar sesión para usar las videollamadas.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-primary/5 py-8">
      <div className="container max-w-6xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2">Videollamadas HD</h1>
          <p className="text-muted-foreground">
            Conecta con hasta 6 personas en videollamadas de alta calidad
          </p>
        </div>

        {!isInCall ? (
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5" />
                Iniciar Videollamada
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="join-room-id">Unirse a una sala existente</Label>
                <div className="flex gap-2">
                  <Input
                    id="join-room-id"
                    placeholder="Ingresa el ID de sala"
                    value={joinRoomId}
                    onChange={(e) => setJoinRoomId(e.target.value)}
                    onKeyPress={handleJoinKeyPress}
                    disabled={isJoining || isStarting}
                    className="uppercase"
                  />
                  <Button
                    variant="outline"
                    onClick={() => joinCall()}
                    disabled={isJoining || isStarting || !joinRoomId.trim()}
                    className="min-w-[90px]"
                  >
                    {isJoining ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Uniendo...
                      </>
                    ) : (
                      'Unirse'
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Ingresa el ID de sala compartido por el anfitrión
                </p>
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">O</span>
                </div>
              </div>

              <Button
                onClick={startCall}
                disabled={isStarting || isJoining}
                className="w-full h-12 text-base gap-2"
              >
                {isStarting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Iniciando...
                  </>
                ) : (
                  <>
                    <Video className="h-5 w-5" />
                    Crear Nueva Sala
                  </>
                )}
              </Button>

              <div className="text-xs text-muted-foreground space-y-1 pt-2">
                <p>✓ Calidad HD/HQ adaptativa</p>
                <p>✓ Hasta 6 participantes</p>
                <p>✓ Baja latencia</p>
                <p>✓ Conexión peer-to-peer segura</p>
                <p>✓ Cambio de cámara durante la llamada</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary" className="gap-2">
                      <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                      En vivo
                    </Badge>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Users className="h-4 w-4" />
                      {participants.length} participante{participants.length !== 1 ? 's' : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-muted-foreground mb-1">ID de Sala</span>
                      <code className="px-3 py-1 bg-muted rounded text-sm font-mono">
                        {roomId}
                      </code>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyRoomId}
                      className="gap-2"
                    >
                      {copied ? (
                        <>
                          <Check className="h-4 w-4" />
                          Copiado
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copiar
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Local video - always shown first */}
                  <div className="relative aspect-video bg-black rounded-lg overflow-hidden ring-2 ring-primary/50">
                    <video
                      ref={localVideoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 rounded text-xs text-white font-medium">
                      Tú {!isMicOn && '🔇'}
                    </div>
                    {!isCameraOn && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                        <div className="text-center">
                          <VideoOff className="h-12 w-12 text-white/50 mx-auto mb-2" />
                          <p className="text-white/70 text-sm">Cámara desactivada</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Remote participants */}
                  {participants
                    .filter((p) => p.id !== myPrincipal)
                    .slice(0, 5)
                    .map((participant) => (
                      <RemoteVideo key={participant.id} participant={participant} />
                    ))}

                  {/* Empty slots */}
                  {[...Array(Math.max(0, 5 - participants.filter((p) => p.id !== myPrincipal).length))].map((_, i) => (
                    <div
                      key={`empty-${i}`}
                      className="relative aspect-video bg-muted rounded-lg flex items-center justify-center"
                    >
                      <div className="text-center">
                        <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-2" />
                        <p className="text-xs text-muted-foreground">Esperando participante...</p>
                      </div>
                      <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 rounded text-xs text-white">
                        Vacío
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center gap-4">
              <Button
                variant={isCameraOn ? 'secondary' : 'destructive'}
                size="lg"
                onClick={toggleCamera}
                className="h-14 w-14 rounded-full"
                title={isCameraOn ? 'Desactivar cámara' : 'Activar cámara'}
              >
                {isCameraOn ? (
                  <Video className="h-6 w-6" />
                ) : (
                  <VideoOff className="h-6 w-6" />
                )}
              </Button>

              <Button
                variant={isMicOn ? 'secondary' : 'destructive'}
                size="lg"
                onClick={toggleMic}
                className="h-14 w-14 rounded-full"
                title={isMicOn ? 'Silenciar micrófono' : 'Activar micrófono'}
              >
                {isMicOn ? (
                  <Mic className="h-6 w-6" />
                ) : (
                  <MicOff className="h-6 w-6" />
                )}
              </Button>

              <Button
                variant="outline"
                size="lg"
                onClick={switchCamera}
                disabled={isSwitchingCamera || !isCameraOn}
                className="h-14 w-14 rounded-full"
                title="Cambiar cámara"
              >
                {isSwitchingCamera ? (
                  <Loader2 className="h-6 w-6 animate-spin" />
                ) : (
                  <SwitchCamera className="h-6 w-6" />
                )}
              </Button>

              <Button
                variant="destructive"
                size="lg"
                onClick={endCall}
                className="h-14 w-14 rounded-full"
                title="Finalizar llamada"
              >
                <PhoneOff className="h-6 w-6" />
              </Button>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">
                Comparte el ID de sala <code className="px-2 py-1 bg-muted rounded text-xs font-mono">{roomId}</code> con otros participantes
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface RemoteVideoProps {
  participant: RoomParticipant;
}

function RemoteVideo({ participant }: RemoteVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && participant.stream) {
      videoRef.current.srcObject = participant.stream;
      videoRef.current.play().catch(err => {
        console.log('Remote video autoplay prevented:', err);
      });
    }
  }, [participant.stream]);

  return (
    <div className="relative aspect-video bg-black rounded-lg overflow-hidden ring-2 ring-primary/30">
      {participant.stream ? (
        <>
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/70 rounded text-xs text-white font-medium">
            {participant.name}
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="text-center">
            <Loader2 className="h-12 w-12 text-white/50 mx-auto mb-2 animate-spin" />
            <p className="text-white/70 text-sm">Conectando...</p>
          </div>
        </div>
      )}
    </div>
  );
}
