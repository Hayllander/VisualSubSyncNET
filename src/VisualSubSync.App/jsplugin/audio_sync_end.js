// Audio sync (end)
// VisualSubSyncNET: a new plugin, not part of VisualSubSync 1.0.1 or Enhanced (requested on 12/12/2026).
// The counterpart of "Audio sync": it compares the subtitle end with the audio (the waveform peaks) and
// reports subtitles that stay on screen long after the voice has ended. Background music or noise can
// make it wrong, so every error must be checked by ear.

VSSPlugin = {
  // ----- Plugin constant -----
  Name : 'Audio sync (end)',
  Description : 'Compares the end of each subtitle with the audio. An error is detected when ' +
    'the voice has already ended but the subtitle is still on screen (silence at the end). ' +
    'Subtitles with no voice at all are reported by "Audio sync". Background music or noise can ' +
    'give false errors: raise the voice level if needed. Needs the waveform.',
  Color : 0x40C040,
  Message : 'Subtitle ends after the audio :',

  // ----- Plugin parameters available from VSS GUI (name must start with "Param") -----
  ParamVoiceLevel : { Value : 10, Unit : '%', Description :
    'Audio level that counts as voice, in percent of the loudest peak of the file (default: 10 %).' },
  ParamMaxLateEnd : { Value : 500, Unit : 'ms', Description :
    'Maximum silence allowed between the end of the voice and the subtitle end (default: 500 ms).' },

  // ----- HasError method called for each subtitle during the error checking -----
  HasError : function(CurrentSub, PreviousSub, NextSub) {
    // No waveform: nothing to compare with.
    if (VSSCore.GetAudioLevel(CurrentSub.Start, CurrentSub.Stop) < 0) {
      return '';
    }

    // Backwards from the subtitle end: where the last voice inside the subtitle ends.
    var voiceEnd = VSSCore.FindAudio(CurrentSub.Stop, CurrentSub.Start, this.ParamVoiceLevel.Value, true);
    if (voiceEnd < 0) {
      return '';
    }

    var late = CurrentSub.Stop - voiceEnd;
    if (late > this.ParamMaxLateEnd.Value) {
      return 'ends ' + late + ' ms after the voice';
    }

    return '';
  }
};
